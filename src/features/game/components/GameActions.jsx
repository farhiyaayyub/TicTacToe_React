import { TEXT } from "../../../constants/text.js";

const GameActions = ({ isSpectator, canRestart, onRestart, onLeave }) => {
  return (
    <div className="game-actions">
      {!isSpectator && (
        <button type="button" className="btn btn-secondary" disabled={!canRestart} onClick={onRestart}>
          {TEXT.RESTART}
        </button>
      )}
      <button type="button" className="btn btn-danger" onClick={onLeave}>
        {isSpectator ? TEXT.STOP_WATCHING : TEXT.LEAVE}
      </button>
    </div>
  );
};

export default GameActions;
