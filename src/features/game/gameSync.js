import * as servletApi from "../../api/servletApi.js";
import { MARKS, MAX_WATCH_ROUNDS, PHASES, SERVER_REPLY } from "../../constants/game.js";
import { parseBoard } from "../../utils/gameRules.js";
import { roundKey } from "../../utils/roomKey.js";

export const SYNC = Object.freeze({
  NO_CHANGE: "noChange",
  OPPONENT_JOINED: "opponentJoined",
  NEW_BOARD: "newBoard",
  NEXT_ROUND_STARTED: "nextRoundStarted",
  OPPONENT_RESTARTED: "opponentRestarted",
  BOARD_NOT_FOUND: "boardNotFound",
  OPPONENT_LEFT: "opponentLeft",
});

function nextKey(game) {
  return roundKey(game.roomCode, game.round + 1);
}

async function pollLobby(game) {
  if (game.lobbyReady) {
    return { type: SYNC.NO_CHANGE };
  }
  return { type: (await servletApi.isGameStarted(game.key)) ? SYNC.OPPONENT_JOINED : SYNC.NO_CHANGE };
}

async function handleRoundGone(game) {
  const reply = await servletApi.createGame(nextKey(game));
  if (reply === MARKS.O) {
    return { type: SYNC.OPPONENT_RESTARTED };
  }
  if (reply === MARKS.X) {
    await servletApi.resetGame(nextKey(game));
  }
  return { type: SYNC.OPPONENT_LEFT };
}

async function pollRound(game) {
  const reply = await servletApi.getBoard(game.key);
  if (reply === SERVER_REPLY.NOT_STARTED) {
    return handleRoundGone(game);
  }
  return { type: SYNC.NEW_BOARD, cells: parseBoard(reply) };
}

async function pollNextRound(game) {
  if (await servletApi.isGameStarted(nextKey(game))) {
    return { type: SYNC.NEXT_ROUND_STARTED };
  }
  if (game.phase === PHASES.RESTART_WAIT) {
    return { type: SYNC.BOARD_NOT_FOUND };
  }
  const reply = await servletApi.getBoard(game.key);
  return { type: reply === SERVER_REPLY.NOT_STARTED ? SYNC.OPPONENT_LEFT : SYNC.NO_CHANGE };
}

async function pollSpectator(game) {
  if (game.phase === PHASES.PLAYING) {
    const cells = parseBoard(await servletApi.getBoard(game.key));
    if (cells) {
      return { type: SYNC.NEW_BOARD, cells };
    }
  }
  const nextCells = parseBoard(await servletApi.getBoard(nextKey(game)));
  if (nextCells) {
    return { type: SYNC.NEXT_ROUND_STARTED, cells: nextCells };
  }
  if (game.phase === PHASES.PLAYING) {
    return { type: SYNC.BOARD_NOT_FOUND };
  }
  const reply = await servletApi.getBoard(game.key);
  return { type: reply === SERVER_REPLY.NOT_STARTED ? SYNC.OPPONENT_LEFT : SYNC.NO_CHANGE };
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

export function releaseRoom(roomCode, round) {
  servletApi.resetGameOnExit(roundKey(roomCode, round));
  servletApi.resetGameOnExit(roundKey(roomCode, round + 1));
}
