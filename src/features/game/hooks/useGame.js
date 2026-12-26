import { useEffect, useState } from "react";
import * as gamesApi from "../../../api/gamesApi.js";
import * as roomsApi from "../../../api/roomsApi.js";
import {
  LOBBY_READY_MS,
  MARKS,
  MAX_FAILED_POLLS,
  MOVE_ERROR,
  OUTCOME,
  PHASES,
  POLL_INTERVAL_MS,
  RESULT_DELAY_MS,
  ROLES,
  ROOM_WAITING,
} from "../../../constants/game.js";
import { ERRORS, TEXT } from "../../../constants/text.js";
import { formatDateTime } from "../../../utils/dates.js";
import { rememberRound } from "../../../utils/gameRounds.js";
import { createEmptyBoard, getMoveError, getOutcome, isSameBoard } from "../../../utils/gameRules.js";
import { addResult } from "../gameView.js";
import { getPlayer } from "../../../utils/players.js";
import { createToast } from "../../../utils/toast.js";

const INITIAL_GAME = Object.freeze({
  role: ROLES.PLAYER,
  phase: PHASES.HOME,
  roomCode: "",
  gameid: "",
  round: 1,
  myMark: null,
  player: { id: "", name: "" },
  cells: createEmptyBoard(),
  score: { me: 0, opponent: 0, draws: 0 },
  lobbyReady: false,
  resultVisible: false,
  isSending: false,
  keepScore: false,
});

const MOVE_MESSAGES = Object.freeze({
  [MOVE_ERROR.OVER]: TEXT.TOAST_OVER,
  [MOVE_ERROR.TURN]: TEXT.TOAST_NOT_YOUR_TURN,
  [MOVE_ERROR.TAKEN]: TEXT.TOAST_TAKEN,
});

const NO_PLAYER = Object.freeze({ id: "", name: "" });

function startSession(setGame, session, keepScore) {
  const { room, ...rest } = session;
  setGame((current) => ({
    ...INITIAL_GAME,
    ...rest,
    roomCode: room.roomcode,
    gameid: room.gameid,
    score: keepScore ? current.score : INITIAL_GAME.score,
    round: keepScore ? current.round + 1 : 1,
  }));
}

// Shows a new board. When it ends the round, the score is updated and the phase changes once.
function applyBoard(setGame, gameid, cells) {
  setGame((current) => {
    if (current.gameid !== gameid || current.phase !== PHASES.PLAYING || isSameBoard(cells, current.cells)) {
      return current;
    }
    const outcome = getOutcome(cells);
    if (outcome.status === OUTCOME.PLAYING) {
      return { ...current, cells };
    }
    return { ...current, cells, phase: PHASES.ROUND_OVER, resultVisible: false, score: addResult(current.score, outcome, current) };
  });
}

// Calls load() every second until the returned cleanup runs. Says once when the connection is lost.
function startPolling(load, onData, setToast) {
  let isStopped = false;
  let failedPolls = 0;
  let timer = null;

  const tick = async () => {
    const result = await load();
    if (isStopped) {
      return;
    }
    if (result.ok) {
      if (failedPolls >= MAX_FAILED_POLLS) {
        setToast(createToast(TEXT.TOAST_CONNECTION_BACK));
      }
      failedPolls = 0;
      onData(result.data);
    } else {
      failedPolls += 1;
      if (failedPolls === MAX_FAILED_POLLS) {
        setToast(createToast(TEXT.TOAST_CONNECTION_LOST, "error"));
      }
    }
    timer = setTimeout(tick, POLL_INTERVAL_MS);
  };

  timer = setTimeout(tick, POLL_INTERVAL_MS);
  return () => {
    isStopped = true;
    clearTimeout(timer);
  };
}

function notFoundAsNoRoom(result) {
  return result.status === 404 ? ERRORS.NO_ROOM : result.msg;
}

const useGame = (setToast) => {
  const [game, setGame] = useState(INITIAL_GAME);
  const [shakingIndex, setShakingIndex] = useState(null);
  const outcome = getOutcome(game.cells);

  // Lobby: GET /rooms/{roomcode} until the second player is in.
  useEffect(() => {
    if (game.phase !== PHASES.LOBBY || game.lobbyReady) {
      return undefined;
    }
    const roomCode = game.roomCode;
    return startPolling(
      () => roomsApi.getRoom(roomCode),
      (data) => {
        if (data.room.players.length === 2) {
          setGame((current) => (current.roomCode === roomCode ? { ...current, lobbyReady: true } : current));
        }
      },
      setToast,
    );
  }, [game.phase, game.lobbyReady, game.roomCode, setToast]);

  // Lobby: once both players are in, show "Ready" for a moment and start the game.
  useEffect(() => {
    if (game.phase !== PHASES.LOBBY || !game.lobbyReady) {
      return undefined;
    }
    const gameid = game.gameid;
    const timer = setTimeout(() => {
      setGame((current) =>
        current.gameid === gameid && current.phase === PHASES.LOBBY ? { ...current, phase: PHASES.PLAYING } : current,
      );
    }, LOBBY_READY_MS);
    return () => clearTimeout(timer);
  }, [game.phase, game.lobbyReady, game.gameid]);

  // Playing: GET /games/{gameid}/board to see the opponent's moves.
  useEffect(() => {
    if (game.phase !== PHASES.PLAYING) {
      return undefined;
    }
    const gameid = game.gameid;
    return startPolling(() => gamesApi.getBoard(gameid), (data) => applyBoard(setGame, gameid, data.board), setToast);
  }, [game.phase, game.gameid, setToast]);

  // Round over: let the players see the winning line before the result shows.
  useEffect(() => {
    if (game.phase !== PHASES.ROUND_OVER) {
      return undefined;
    }
    const gameid = game.gameid;
    const timer = setTimeout(() => {
      setGame((current) =>
        current.gameid === gameid && current.phase === PHASES.ROUND_OVER ? { ...current, resultVisible: true } : current,
      );
    }, RESULT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [game.phase, game.gameid]);

  const createRoom = async (keepScore = game.keepScore) => {
    const player = getPlayer(MARKS.X);
    const result = await roomsApi.createRoom(player);
    if (!result.ok) {
      throw new Error(result.msg);
    }
    startSession(setGame, { room: result.data.room, myMark: MARKS.X, player, phase: PHASES.LOBBY }, keepScore);
  };

  const joinRoom = async (roomCode) => {
    const player = getPlayer(MARKS.O);
    const result = await roomsApi.joinRoom(roomCode, player);
    if (!result.ok) {
      throw new Error(notFoundAsNoRoom(result));
    }
    startSession(
      setGame,
      { room: result.data.room, myMark: MARKS.O, player, phase: PHASES.LOBBY, lobbyReady: true },
      game.keepScore,
    );
  };

  const watchRoom = async (roomCode) => {
    const roomResult = await roomsApi.getRoom(roomCode);
    if (!roomResult.ok) {
      throw new Error(notFoundAsNoRoom(roomResult));
    }
    const { room } = roomResult.data;
    if (room.status === ROOM_WAITING) {
      throw new Error(ERRORS.NO_LIVE_GAME);
    }
    const boardResult = await gamesApi.getBoard(room.gameid);
    if (!boardResult.ok) {
      throw new Error(boardResult.msg);
    }
    startSession(setGame, { room, role: ROLES.SPECTATOR, player: NO_PLAYER, phase: PHASES.PLAYING }, false);
    applyBoard(setGame, room.gameid, boardResult.data.board);
  };

  const rejectCell = (index, message) => {
    setShakingIndex(index);
    setToast(createToast(message, "error"));
  };

  // Checks the move here first, then POST /games/save. The web service checks it again.
  const playCell = async (index) => {
    const { role, phase, isSending, cells, myMark, gameid, player, round } = game;
    if (role !== ROLES.PLAYER || isSending || phase === PHASES.LOBBY) {
      return;
    }
    const error = getMoveError(cells, index, myMark);
    if (error || phase !== PHASES.PLAYING) {
      rejectCell(index, MOVE_MESSAGES[error || MOVE_ERROR.OVER]);
      return;
    }
    setGame((current) => ({ ...current, isSending: true }));
    const result = await gamesApi.saveMove({
      gameid,
      playerid: player.id,
      playerName: player.name,
      symbol: myMark,
      location: index,
      datesave: formatDateTime(new Date()),
    });
    setGame((current) => ({ ...current, isSending: false }));
    if (!result.ok) {
      rejectCell(index, result.msg);
      return;
    }
    rememberRound(gameid, round);
    applyBoard(setGame, gameid, cells.map((cell, cellIndex) => (cellIndex === index ? myMark : cell)));
  };

  // The web service has one game per room, so the next round is played in a new room.
  const playAgain = async () => {
    try {
      await createRoom(true);
    } catch (error) {
      setToast(createToast(error.message, "error"));
    }
  };

  const joinNextRoom = () => {
    setGame((current) => ({ ...INITIAL_GAME, score: current.score, round: current.round, keepScore: true }));
    setToast(createToast(TEXT.TOAST_JOIN_NEXT));
  };

  const leaveGame = () => setGame(INITIAL_GAME);

  const dismissResult = () => setGame((current) => ({ ...current, resultVisible: false }));

  return {
    game,
    outcome,
    shakingIndex,
    clearShake: () => setShakingIndex(null),
    createRoom,
    joinRoom,
    watchRoom,
    playCell,
    playAgain,
    joinNextRoom,
    leaveGame,
    dismissResult,
  };
};

export default useGame;
