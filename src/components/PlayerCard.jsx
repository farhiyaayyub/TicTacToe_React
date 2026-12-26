import { TEXT } from "../constants/text.js";

const PlayerCard = ({ mark, name, detail, score = 0, showScore = false, isActive = false, isReady = false }) => {
  const markClass = `is-${mark.toLowerCase()}`;
  const className = ["player-card", markClass, isActive && "is-active", isReady && "is-ready"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <span className={`mark-badge ${markClass}`} aria-hidden="true">
        {mark}
      </span>
      <div className="player-info">
        <span className="player-name">{name}</span>
        <span className="player-detail">{detail}</span>
      </div>
      {showScore && (
        <div className="player-score">
          <span className="player-score-value">{score}</span>
          <span className="player-score-label">{TEXT.WINS}</span>
        </div>
      )}
    </div>
  );
};

export default PlayerCard;
