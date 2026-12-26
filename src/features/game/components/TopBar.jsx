import { TEXT } from "../../../constants/text.js";

const TopBar = ({ roomCode, round, isSpectator, onCopy }) => {
  const roundText = `${TEXT.ROUND} ${round}`;

  return (
    <header className="top-bar">
      <span className="brand">{TEXT.APP_TITLE}</span>
      <div className="room-chip">
        <span className="room-chip-label">{TEXT.ROOM}</span>
        <strong className="room-chip-code">{roomCode}</strong>
        {!isSpectator && (
          <button type="button" className="btn btn-secondary btn-small" onClick={() => onCopy(roomCode)}>
            {TEXT.COPY}
          </button>
        )}
      </div>
      <span className="round-tag">{isSpectator ? `${TEXT.SPECTATING} · ${roundText}` : roundText}</span>
    </header>
  );
};

export default TopBar;
