import { EMPTY, MARKS } from "../constants/game.js";
import { toCoordinates } from "../utils/gameRules.js";
import Mark from "./Mark.jsx";

function getCellLabel(index, value) {
  const { x, y } = toCoordinates(index);
  return `Row ${y + 1}, column ${x + 1}: ${value || "empty"}`;
}

function getCellClass(value, isWinning, isShaking) {
  return [
    "cell",
    value === EMPTY && "is-empty",
    value === MARKS.X && "is-x",
    value === MARKS.O && "is-o",
    isWinning && "is-winning",
    isShaking && "is-shaking",
  ]
    .filter(Boolean)
    .join(" ");
}

const Board = ({
  cells,
  winningLine = [],
  isMyTurn = false,
  previewMark = "",
  isReadOnly = false,
  shakingIndex = null,
  onCellClick,
  onShakeEnd,
}) => {
  return (
    <div className={`board-wrap${isReadOnly ? " is-small" : ""}`}>
      <div
        className={`board ${isMyTurn ? "is-my-turn" : "is-locked"}`}
        role="group"
        aria-label="Tic Tac Toe board"
        data-preview={previewMark}
      >
        {cells.map((value, index) => (
          // A cell is always the same square of the board, so its index is a stable key.
          <button
            key={index}
            type="button"
            className={getCellClass(value, winningLine.includes(index), shakingIndex === index)}
            disabled={isReadOnly}
            aria-label={getCellLabel(index, value)}
            onClick={onCellClick ? () => onCellClick(index) : undefined}
            onAnimationEnd={shakingIndex === index ? onShakeEnd : undefined}
          >
            {value !== EMPTY && <Mark mark={value} />}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Board;
