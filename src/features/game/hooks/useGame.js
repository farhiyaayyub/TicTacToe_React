import { useEffect, useState } from "react";
import * as servletApi from "../../../api/servletApi.js";
import {
  ACTIVE_PHASES,
  LOBBY_READY_MS,
  MARKS,
  MAX_MISSED_POLLS,
  MOVE_ERROR,
  PHASES,
  RESULT_DELAY_MS,
  ROLES,
  SERVER_REPLY,
} from "../../../constants/game.js";
import { ERRORS, TEXT } from "../../../constants/text.js";
import { getMoveError, getOutcome, parseBoard, toCoordinates } from "../../../utils/gameRules.js";
import { getPlayer } from "../../../utils/players.js";
import { startPolling } from "../../../utils/polling.js";
import { roundKey } from "../../../utils/roomKey.js";
import { createToast } from "../../../utils/toast.js";
import { canPoll, findLiveRound, pollOnce, releaseRoom, SYNC } from "../gameSync.js";
import { applyBoard, enterRound, INITIAL_GAME, isStillOn, startSession, updateIfStillOn } from "../gameState.js";
import { recordMove, wasUsed } from "../moveRecorder.js";

const MOVE_MESSAGES = Object.freeze({
  [MOVE_ERROR.OVER]: TEXT.TOAST_OVER,
  [MOVE_ERROR.TURN]: TEXT.TOAST_NOT_YOUR_TURN,
  [MOVE_ERROR.TAKEN]: TEXT.TOAST_TAKEN,
});

const NO_PLAYER = Object.freeze({ id: "", name: "" });

function assertMark(reply) {
  if (reply !== MARKS.X && reply !== MARKS.O) {
    throw new Error(ERRORS.UNEXPECTED_GAME_REPLY);
  }
}

// The whole game, like the GameController of the vanilla app: rooms on the Payara servlets,
// the board, the score and the phase (home, lobby, playing, round over, waiting, ended).
const useGame = (setToast) => {
  const [game, setGame] = useState(INITIAL_GAME);
  const [shakingIndex, setShakingIndex] = useState(null);
  const [isSaveFailing, setIsSaveFailing] = useState(false);
  const outcome = getOutcome(game.cells);
  const isSpectator = game.role === ROLES.SPECTATOR;

  // Every second while in a room: ask the servlets what changed (see gameSync.js).
  useEffect(() => {
    if (!canPoll(game.phase, isSpectator)) {
      return undefined;
    }
    const snapshot = {
      phase: game.phase,
      key: game.key,
      roomCode: game.roomCode,
      round: game.round,
      lobbyReady: game.lobbyReady,
    };
    const { phase, key, roomCode, round } = snapshot;
    let missedPolls = 0;

    const endSession = () => {
      if (!isSpectator) {
        releaseRoom(roomCode, round);
      }
      setGame((current) => updateIfStillOn(current, key, phase, { phase: PHASES.ENDED, resultVisible: false }));
    };

    const goToNextRound = (cells) => {
      setGame((current) => {
        if (!isStillOn(current, key, phase)) {
          return current;
        }
        const next = enterRound(current, round + 1);
        return cells ? applyBoard(next, next.key, cells) : next;
      });
    };

    const tick = async () => {
      const result = await pollOnce(snapshot, isSpectator);
      if (result.type === SYNC.STARTED) {
        setGame((current) => updateIfStillOn(current, key, phase, { lobbyReady: true }));
      } else if (result.type === SYNC.BOARD) {
        setGame((current) => (current.phase === phase ? applyBoard(current, key, result.cells) : current));
      } else if (result.type === SYNC.NEXT_ROUND) {
        goToNextRound(result.cells);
      } else if (result.type === SYNC.RESTARTED) {
        goToNextRound(null);
        setToast(createToast(TEXT.TOAST_RESTARTED));
      } else if (result.type === SYNC.MISSED) {
        missedPolls += 1;
        if (missedPolls >= MAX_MISSED_POLLS) {
          endSession();
        }
      } else if (result.type === SYNC.ENDED) {
        endSession();
      }
    };
    return startPolling(tick, setToast);
  }, [game.phase, game.key, game.roomCode, game.round, game.lobbyReady, isSpectator, setToast]);

  // Lobby: once both players are in, show "Ready" for a moment, then start the game.
  useEffect(() => {
    if (game.phase !== PHASES.LOBBY || !game.lobbyReady) {
      return undefined;
    }
    const key = game.key;
    const timer = setTimeout(() => {
      setGame((current) => updateIfStillOn(current, key, PHASES.LOBBY, { phase: PHASES.PLAYING }));
    }, LOBBY_READY_MS);
    return () => clearTimeout(timer);
  }, [game.phase, game.lobbyReady, game.key]);

  // Round over: let the players see the winning line before the result shows.
  useEffect(() => {
    if (game.phase !== PHASES.ROUND_OVER) {
      return undefined;
    }
    const key = game.key;
    const timer = setTimeout(() => {
      setGame((current) => updateIfStillOn(current, key, PHASES.ROUND_OVER, { resultVisible: true }));
    }, RESULT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [game.phase, game.key]);

  // Closing or refreshing the tab ends the game for the opponent, like the vanilla pagehide.
  useEffect(() => {
    if (game.role !== ROLES.PLAYER || !ACTIVE_PHASES.includes(game.phase)) {
      return undefined;
    }
    const roomCode = game.roomCode;
    const round = game.round;
    const handlePageHide = () => releaseRoom(roomCode, round);
    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [game.role, game.phase, game.roomCode, game.round]);

  const createRoom = async (roomCode) => {
    if (await wasUsed(roomCode)) {
      throw new Error(ERRORS.KEY_USED_BEFORE);
    }
    const reply = await servletApi.createGame(roomCode);
    if (reply === SERVER_REPLY.ALREADY_STARTED) {
      throw new Error(ERRORS.KEY_IN_USE);
    }
    assertMark(reply);
    setGame(startSession({ role: ROLES.PLAYER, roomCode, myMark: reply, player: getPlayer(reply) }));
    if (reply === MARKS.O) {
      setToast(createToast(TEXT.TOAST_JOINED_EXISTING));
    }
  };

  const joinRoom = async (roomCode) => {
    const reply = await servletApi.createGame(roomCode);
    if (reply === SERVER_REPLY.ALREADY_STARTED) {
      throw new Error(ERRORS.ROOM_FULL);
    }
    assertMark(reply);
    if (reply === MARKS.X) {
      await servletApi.resetGame(roomCode);
      throw new Error(ERRORS.NO_ROOM);
    }
    setGame(startSession({ role: ROLES.PLAYER, roomCode, myMark: MARKS.O, player: getPlayer(MARKS.O) }));
  };

  const watchRoom = async (roomCode) => {
    const live = await findLiveRound(roomCode);
    if (!live) {
      throw new Error(ERRORS.NO_LIVE_GAME);
    }
    const session = startSession({ role: ROLES.SPECTATOR, roomCode, myMark: null, player: NO_PLAYER });
    const watching = enterRound(session, live.round);
    setGame(applyBoard(watching, watching.key, live.cells));
  };

  const leaveGame = () => {
    if (game.role === ROLES.PLAYER && game.phase !== PHASES.HOME) {
      releaseRoom(game.roomCode, game.round);
    }
    setGame(INITIAL_GAME);
  };

  const rejectCell = (index, message) => {
    setShakingIndex(index);
    setToast(createToast(message, "error"));
  };

  // POST /games/save for every move of this player. A failing save is shown once, not every move.
  const saveMove = async (key, location) => {
    const result = await recordMove({ key, player: game.player, symbol: game.myMark, location });
    if (result.ok) {
      setIsSaveFailing(false);
    } else if (!isSaveFailing) {
      setIsSaveFailing(true);
      setToast(createToast(result.msg, "error"));
    }
  };

  // Checks the move here first, then sends it to the move servlet, which answers with the new board.
  const playCell = async (index) => {
    const { role, phase, isSending, cells, myMark, key } = game;
    if (role !== ROLES.PLAYER || isSending || phase === PHASES.LOBBY) {
      return;
    }
    const error = getMoveError(cells, index, myMark);
    if (error || phase !== PHASES.PLAYING) {
      rejectCell(index, MOVE_MESSAGES[error || MOVE_ERROR.OVER]);
      return;
    }
    setGame((current) => ({ ...current, isSending: true }));
    try {
      const { x, y } = toCoordinates(index);
      const reply = await servletApi.move(key, myMark, x, y);
      if (reply === SERVER_REPLY.TAKEN) {
        rejectCell(index, TEXT.TOAST_TAKEN);
        return;
      }
      const nextCells = parseBoard(reply);
      if (nextCells) {
        saveMove(key, index);
        setGame((current) => (current.phase === PHASES.PLAYING ? applyBoard(current, key, nextCells) : current));
      }
    } catch (requestError) {
      setToast(createToast(requestError.message, "error"));
    } finally {
      setGame((current) => ({ ...current, isSending: false }));
    }
  };

  // Play again joins the next round of the same room. The first to press waits for the other.
  const playAgain = async () => {
    const { phase, key, roomCode, round } = game;
    if (phase !== PHASES.ROUND_OVER) {
      return;
    }
    try {
      const reply = await servletApi.createGame(roundKey(roomCode, round + 1));
      assertMark(reply);
      if (reply === MARKS.X) {
        setGame((current) => updateIfStillOn(current, key, phase, { phase: PHASES.REMATCH_WAIT, resultVisible: false }));
      } else {
        setGame((current) => (isStillOn(current, key, phase) ? enterRound(current, round + 1) : current));
      }
    } catch (error) {
      setToast(createToast(error.message, "error"));
    }
  };

  // Restart starts the next round now: join it first, then close this one so the opponent follows.
  const restartRound = async () => {
    const { role, phase, key, roomCode, round } = game;
    if (role !== ROLES.PLAYER || phase !== PHASES.PLAYING) {
      return;
    }
    setGame((current) => updateIfStillOn(current, key, phase, { phase: PHASES.RESTART_WAIT }));
    try {
      const reply = await servletApi.createGame(roundKey(roomCode, round + 1));
      if (reply === MARKS.O) {
        setGame((current) => (isStillOn(current, key, PHASES.RESTART_WAIT) ? enterRound(current, round + 1) : current));
        return;
      }
      await servletApi.resetGame(key);
    } catch (error) {
      setGame((current) => updateIfStillOn(current, key, PHASES.RESTART_WAIT, { phase: PHASES.PLAYING }));
      setToast(createToast(error.message, "error"));
    }
  };

  return {
    game,
    outcome,
    shakingIndex,
    clearShake: () => setShakingIndex(null),
    createRoom,
    joinRoom,
    watchRoom,
    leaveGame,
    playCell,
    playAgain,
    restartRound,
    dismissResult: () => setGame((current) => ({ ...current, resultVisible: false })),
  };
};

export default useGame;
