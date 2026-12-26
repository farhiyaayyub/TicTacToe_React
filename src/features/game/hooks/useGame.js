import { useEffect, useState } from "react";
import * as gamesApi from "../../../api/gamesApi.js";
import * as roomsApi from "../../../api/roomsApi.js";
import { LOBBY_READY_MS, MARKS, MOVE_ERROR, PHASES, RESULT_DELAY_MS, ROLES, ROOM_WAITING } from "../../../constants/game.js";
import { ERRORS, TEXT } from "../../../constants/text.js";
import { formatDateTime } from "../../../utils/dates.js";
import { rememberRound } from "../../../utils/gameRounds.js";
import { getMoveError, getOutcome } from "../../../utils/gameRules.js";
import { getPlayer } from "../../../utils/players.js";
import { startPolling } from "../../../utils/polling.js";
import { createToast } from "../../../utils/toast.js";
import { applyBoard, changePhase, INITIAL_GAME, startSession } from "../gameState.js";

const MOVE_MESSAGES = Object.freeze({
  [MOVE_ERROR.OVER]: TEXT.TOAST_OVER,
  [MOVE_ERROR.TURN]: TEXT.TOAST_NOT_YOUR_TURN,
  [MOVE_ERROR.TAKEN]: TEXT.TOAST_TAKEN,
});

const NO_PLAYER = Object.freeze({ id: "", name: "" });

function roomError(result) {
  return result.status === 404 ? ERRORS.NO_ROOM : result.msg;
}

// The whole game: rooms, the board, the score and the phase (home, lobby, playing, round over).
const useGame = (setToast) => {
  const [game, setGame] = useState(INITIAL_GAME);
  const [shakingIndex, setShakingIndex] = useState(null);
  const outcome = getOutcome(game.cells);

  // Lobby: GET /rooms/{roomcode} every second until the second player is in.
  useEffect(() => {
    if (game.phase !== PHASES.LOBBY || game.lobbyReady) {
      return undefined;
    }
    const roomCode = game.roomCode;
    const gameid = game.gameid;
    const onRoom = (data) => {
      if (data.room.players.length === 2) {
        setGame((current) => changePhase(current, gameid, PHASES.LOBBY, { lobbyReady: true }));
      }
    };
    return startPolling(() => roomsApi.getRoom(roomCode), onRoom, setToast);
  }, [game.phase, game.lobbyReady, game.roomCode, game.gameid, setToast]);

  // Lobby: once both players are in, show "Ready" for a moment, then start the game.
  useEffect(() => {
    if (game.phase !== PHASES.LOBBY || !game.lobbyReady) {
      return undefined;
    }
    const gameid = game.gameid;
    const timer = setTimeout(() => {
      setGame((current) => changePhase(current, gameid, PHASES.LOBBY, { phase: PHASES.PLAYING }));
    }, LOBBY_READY_MS);
    return () => clearTimeout(timer);
  }, [game.phase, game.lobbyReady, game.gameid]);

  // Playing: GET /games/{gameid}/board every second to see the opponent's moves.
  useEffect(() => {
    if (game.phase !== PHASES.PLAYING) {
      return undefined;
    }
    const gameid = game.gameid;
    const onBoard = (data) => setGame((current) => applyBoard(current, gameid, data.board));
    return startPolling(() => gamesApi.getBoard(gameid), onBoard, setToast);
  }, [game.phase, game.gameid, setToast]);

  // Round over: let the players see the winning line before the result shows.
  useEffect(() => {
    if (game.phase !== PHASES.ROUND_OVER) {
      return undefined;
    }
    const gameid = game.gameid;
    const timer = setTimeout(() => {
      setGame((current) => changePhase(current, gameid, PHASES.ROUND_OVER, { resultVisible: true }));
    }, RESULT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [game.phase, game.gameid]);

  const createRoom = async (keepScore = game.keepScore) => {
    const player = getPlayer(MARKS.X);
    const result = await roomsApi.createRoom(player);
    if (!result.ok) {
      throw new Error(result.msg);
    }
    const session = { room: result.data.room, myMark: MARKS.X, player, phase: PHASES.LOBBY };
    setGame((current) => startSession(current, session, keepScore));
  };

  const joinRoom = async (roomCode) => {
    const player = getPlayer(MARKS.O);
    const result = await roomsApi.joinRoom(roomCode, player);
    if (!result.ok) {
      throw new Error(roomError(result));
    }
    const session = { room: result.data.room, myMark: MARKS.O, player, phase: PHASES.LOBBY, lobbyReady: true };
    setGame((current) => startSession(current, session, current.keepScore));
  };

  const watchRoom = async (roomCode) => {
    const roomResult = await roomsApi.getRoom(roomCode);
    if (!roomResult.ok) {
      throw new Error(roomError(roomResult));
    }
    const { room } = roomResult.data;
    if (room.status === ROOM_WAITING) {
      throw new Error(ERRORS.NO_LIVE_GAME);
    }
    const boardResult = await gamesApi.getBoard(room.gameid);
    if (!boardResult.ok) {
      throw new Error(boardResult.msg);
    }
    const session = { room, role: ROLES.SPECTATOR, player: NO_PLAYER, phase: PHASES.PLAYING };
    setGame((current) => applyBoard(startSession(current, session, false), room.gameid, boardResult.data.board));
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
    const nextCells = cells.map((cell, cellIndex) => (cellIndex === index ? myMark : cell));
    setGame((current) => applyBoard(current, gameid, nextCells));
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
    leaveGame: () => setGame(INITIAL_GAME),
    dismissResult: () => setGame((current) => ({ ...current, resultVisible: false })),
  };
};

export default useGame;
