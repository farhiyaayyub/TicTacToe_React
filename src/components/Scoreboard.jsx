import { MARKS } from "../constants/game.js";
import { TEXT } from "../constants/text.js";
import PlayerCard from "./PlayerCard.jsx";

const Scoreboard = ({ players, draws, activeMark = null, isCompact = false }) => {
  return (
    <div className={`scoreboard${isCompact ? " is-compact" : ""}`} aria-label="Scoreboard">
      <PlayerCard {...players[MARKS.X]} mark={MARKS.X} showScore isActive={!isCompact && activeMark === MARKS.X} />
      <div className="draws-box">
        <span className="draws-value">{draws}</span>
        <span className="draws-label">{TEXT.DRAWS}</span>
      </div>
      <PlayerCard {...players[MARKS.O]} mark={MARKS.O} showScore isActive={!isCompact && activeMark === MARKS.O} />
    </div>
  );
};

export default Scoreboard;
