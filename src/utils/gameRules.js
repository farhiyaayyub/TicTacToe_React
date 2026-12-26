import { BOARD_SEPARATOR, BOARD_SIZE, CELL_COUNT, EMPTY, MARKS, MOVE_ERROR, OUTCOME, WIN_LINES } from "../constants/game.js";

export function createEmptyBoard() {
  return new Array(CELL_COUNT).fill(EMPTY);
}

// The servlets send the board as text, for example "X:O::X::::". Returns null for any other reply.
export function parseBoard(boardText) {
  const parts = String(boardText).split(BOARD_SEPARATOR);
  if (parts.length < CELL_COUNT) {
    return null;
  }
  const cells = parts.slice(0, CELL_COUNT);
  return cells.every((cell) => cell === EMPTY || cell === MARKS.X || cell === MARKS.O) ? cells : null;
}

export function isSameBoard(first, second) {
  return first.every((cell, index) => cell === second[index]);
}

function countMarks(cells, mark) {
  return cells.filter((cell) => cell === mark).length;
}

// X always goes first, then the marks alternate.
export function getNextMark(cells) {
  return countMarks(cells, MARKS.X) === countMarks(cells, MARKS.O) ? MARKS.X : MARKS.O;
}

function findWin(cells) {
  const line = WIN_LINES.find(
    ([a, b, c]) => cells[a] !== EMPTY && cells[a] === cells[b] && cells[a] === cells[c],
  );
  return line ? { mark: cells[line[0]], line } : null;
}

export function getOutcome(cells) {
  const win = findWin(cells);
  if (win) {
    return { status: OUTCOME.WIN, mark: win.mark, line: win.line };
  }
  if (cells.every((cell) => cell !== EMPTY)) {
    return { status: OUTCOME.DRAW, mark: null, line: [] };
  }
  return { status: OUTCOME.PLAYING, mark: null, line: [] };
}

export function getMoveError(cells, index, myMark) {
  if (getOutcome(cells).status !== OUTCOME.PLAYING) {
    return MOVE_ERROR.OVER;
  }
  if (getNextMark(cells) !== myMark) {
    return MOVE_ERROR.TURN;
  }
  if (cells[index] !== EMPTY) {
    return MOVE_ERROR.TAKEN;
  }
  return null;
}

export function toCoordinates(index) {
  return { x: index % BOARD_SIZE, y: Math.floor(index / BOARD_SIZE) };
}

// The board after the first `step` moves, used by the replay.
export function boardFromMoves(moves, step) {
  const cells = createEmptyBoard();
  moves.slice(0, step).forEach((move) => {
    if (move.location >= 0 && move.location < CELL_COUNT) {
      cells[move.location] = move.symbol;
    }
  });
  return cells;
}
