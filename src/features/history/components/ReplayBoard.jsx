import { TEXT } from "../../../constants/text.js";
import { boardFromMoves, getOutcome } from "../../../utils/gameRules.js";
import Board from "../../../components/Board.jsx";

function getReplayStatus(step, total) {
  if (step === 0) {
    return TEXT.REPLAY_START;
  }
  return step >= total ? TEXT.REPLAY_DONE(total) : TEXT.REPLAY_STEP(step, total);
}

const ReplayBoard = ({ moves, step, onReplay }) => {
  const cells = boardFromMoves(moves, step);

  return (
    <div className="replay">
      <Board cells={cells} winningLine={getOutcome(cells).line} isReadOnly />
      <div className="replay-controls">
        <p className="replay-status" aria-live="polite">
          {getReplayStatus(step, moves.length)}
        </p>
        <button type="button" className="btn btn-primary btn-small" onClick={onReplay}>
          {TEXT.REPLAY}
        </button>
      </div>
    </div>
  );
};

export default ReplayBoard;
