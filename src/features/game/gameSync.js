import * as servletApi from "../../api/servletApi.js";
import { MARKS, MAX_WATCH_ROUNDS, PHASES, SERVER_REPLY } from "../../constants/game.js";
import { parseBoard } from "../../utils/gameRules.js";
import { roundKey } from "../../utils/roomKey.js";

// One poll of the Payara servlets, like PlayerSync and SpectatorSync of the vanilla app.
// Each function returns what happened; useGame decides how the state changes.

export const SYNC = Object.freeze({
  NONE: "none",
  STARTED: "started", // lobby: the second player is in
  BOARD: "board", // a new board for this round
  NEXT_ROUND: "nextRound", // the next round has started
  RESTARTED: "restarted", // the opponent restarted the round
  MISSED: "missed", // nothing found this time
  ENDED: "ended", // the room is gone: the opponent left
});

function nextKey(game) {
  return roundKey(game.roomCode, game.round + 1);
}

async function pollLobby(game) {
  if (game.lobbyReady) {
    return { type: SYNC.NONE };
  }
  return { type: (await servletApi.isGameStarted(game.key)) ? SYNC.STARTED : SYNC.NONE };
}

// The round is gone when the board says "[GAME NOT YET STARTED]": either the opponent pressed
// Restart (they already joined the next round as X, so we join it as O) or they left.
async function handleRoundGone(game) {
  const reply = await servletApi.createGame(nextKey(game));
  if (reply === MARKS.O) {
    return { type: SYNC.RESTARTED };
  }
  if (reply === MARKS.X) {
    await servletApi.resetGame(nextKey(game));
  }
  return { type: SYNC.ENDED };
}

async function pollRound(game) {
  const reply = await servletApi.getBoard(game.key);
  if (reply === SERVER_REPLY.NOT_STARTED) {
    return handleRoundGone(game);
  }
  return { type: SYNC.BOARD, cells: parseBoard(reply) };
}

// Waiting after Play again or Restart: has the opponent joined the next round yet?
async function pollNextRound(game) {
  if (await servletApi.isGameStarted(nextKey(game))) {
    return { type: SYNC.NEXT_ROUND };
  }
  if (game.phase === PHASES.RESTART_WAIT) {
    return { type: SYNC.MISSED };
  }
  const reply = await servletApi.getBoard(game.key);
  return { type: reply === SERVER_REPLY.NOT_STARTED ? SYNC.ENDED : SYNC.NONE };
}

async function pollSpectator(game) {
  if (game.phase === PHASES.PLAYING) {
    const cells = parseBoard(await servletApi.getBoard(game.key));
    if (cells) {
      return { type: SYNC.BOARD, cells };
    }
  }
  const nextCells = parseBoard(await servletApi.getBoard(nextKey(game)));
  if (nextCells) {
    return { type: SYNC.NEXT_ROUND, cells: nextCells };
  }
  if (game.phase === PHASES.PLAYING) {
    return { type: SYNC.MISSED };
  }
  const reply = await servletApi.getBoard(game.key);
  return { type: reply === SERVER_REPLY.NOT_STARTED ? SYNC.ENDED : SYNC.NONE };
}

const PLAYER_POLLS = Object.freeze({
  [PHASES.LOBBY]: pollLobby,
  [PHASES.PLAYING]: pollRound,
  [PHASES.ROUND_OVER]: pollRound,
  [PHASES.REMATCH_WAIT]: pollNextRound,
  [PHASES.RESTART_WAIT]: pollNextRound,
});

const SPECTATOR_PHASES = Object.freeze([PHASES.PLAYING, PHASES.ROUND_OVER]);

export function canPoll(phase, isSpectator) {
  return isSpectator ? SPECTATOR_PHASES.includes(phase) : Boolean(PLAYER_POLLS[phase]);
}

export function pollOnce(game, isSpectator) {
  return isSpectator ? pollSpectator(game) : PLAYER_POLLS[game.phase](game);
}

// Watch: the newest round of the room that has a board.
export async function findLiveRound(roomCode) {
  const rounds = Array.from({ length: MAX_WATCH_ROUNDS }, (_, index) => index + 1);
  const replies = await Promise.all(rounds.map((round) => servletApi.getBoard(roundKey(roomCode, round))));
  for (let index = replies.length - 1; index >= 0; index -= 1) {
    const cells = parseBoard(replies[index]);
    if (cells) {
      return { round: rounds[index], cells };
    }
  }
  return null;
}

// Leaving: frees the current round and the next one, so nobody waits in an empty room.
export function releaseRoom(roomCode, round) {
  servletApi.resetGameOnExit(roundKey(roomCode, round));
  servletApi.resetGameOnExit(roundKey(roomCode, round + 1));
}
