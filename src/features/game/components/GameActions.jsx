import { TEXT } from "../../../constants/text.js";

const GameActions = ({ isSpectator, onLeave }) => {
  return (
    <div className="game-actions">
      <button type="button" className="btn btn-danger" onClick={onLeave}>
        {isSpectator ? TEXT.STOP_WATCHING : TEXT.LEAVE}
      </button>
    </div>
  );
};

export default GameActions;
