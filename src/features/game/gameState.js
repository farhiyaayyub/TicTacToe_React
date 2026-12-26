import { MARKS, OUTCOME, PHASES, ROLES } from "../../constants/game.js";
import { createEmptyBoard, getOutcome, isSameBoard } from "../../utils/gameRules.js";
import { roundKey } from "../../utils/roomKey.js";

// Plain functions that take the current game state and return the next one (never change it).

export const INITIAL_GAME = Object.freeze({
  role: ROLES.PLAYER,
  phase: PHASES.HOME,
  roomCode: "",
  round: 1,
  key: "",
  myMark: null,
  player: { id: "", name: "" },
  cells: createEmptyBoard(),
  score: { [MARKS.X]: 0, [MARKS.O]: 0, draws: 0 },
  lobbyReady: false,
  resultVisible: false,
  isSending: false,
});

export function startSession({ role, roomCode, myMark, player }) {
  return {
    ...INITIAL_GAME,
    role,
    roomCode,
    key: roomCode,
    myMark,
    player,
    phase: PHASES.LOBBY,
    lobbyReady: role === ROLES.PLAYER && myMark === MARKS.O,
  };
}

// The next round of the same room: an empty board, the score stays.
export function enterRound(current, round) {
  return {
    ...current,
    round,
    key: roundKey(current.roomCode, round),
    phase: PHASES.PLAYING,
    cells: createEmptyBoard(),
    resultVisible: false,
  };
}

function addResult(score, outcome) {
  if (outcome.status === OUTCOME.DRAW) {
    return { ...score, draws: score.draws + 1 };
  }
  return { ...score, [outcome.mark]: score[outcome.mark] + 1 };
}

// Shows a new board. When it ends the round, the score is updated and the phase changes once.
export function applyBoard(current, key, cells) {
  if (!cells || current.key !== key || isSameBoard(cells, current.cells)) {
    return current;
  }
  const outcome = getOutcome(cells);
  if (current.phase !== PHASES.PLAYING || outcome.status === OUTCOME.PLAYING) {
    return { ...current, cells };
  }
  return { ...current, cells, phase: PHASES.ROUND_OVER, resultVisible: false, score: addResult(current.score, outcome) };
}

// Changes the state only if it is still the same round in the expected phase, because an
// answer from the server can arrive after the player already moved on.
export function isStillOn(current, key, phase) {
  return current.key === key && current.phase === phase;
}

export function updateIfStillOn(current, key, phase, changes) {
  return isStillOn(current, key, phase) ? { ...current, ...changes } : current;
}
