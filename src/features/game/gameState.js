import { OUTCOME, PHASES, ROLES } from "../../constants/game.js";
import { createEmptyBoard, getOutcome, isSameBoard } from "../../utils/gameRules.js";
import { addResult } from "./gameView.js";

// Plain functions that take the current game state and return the next one (never change it).

export const INITIAL_GAME = Object.freeze({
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

// A new room. With keepScore the score goes on and the round number goes up (Play again).
export function startSession(current, { room, ...session }, keepScore) {
  return {
    ...INITIAL_GAME,
    ...session,
    roomCode: room.roomcode,
    gameid: room.gameid,
    score: keepScore ? current.score : INITIAL_GAME.score,
    round: keepScore ? current.round + 1 : 1,
  };
}

// Shows a new board. When it ends the round, the score is updated and the phase changes once.
export function applyBoard(current, gameid, cells) {
  if (current.gameid !== gameid || current.phase !== PHASES.PLAYING || isSameBoard(cells, current.cells)) {
    return current;
  }
  const outcome = getOutcome(cells);
  if (outcome.status === OUTCOME.PLAYING) {
    return { ...current, cells };
  }
  return { ...current, cells, phase: PHASES.ROUND_OVER, resultVisible: false, score: addResult(current.score, outcome, current) };
}

// Moves to the next phase only if the game is still the same game in the expected phase.
export function changePhase(current, gameid, fromPhase, changes) {
  return current.gameid === gameid && current.phase === fromPhase ? { ...current, ...changes } : current;
}
