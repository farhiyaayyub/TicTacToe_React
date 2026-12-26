import { MARKS } from "../../../constants/game.js";
import { getPlayerName } from "../../../utils/players.js";

const PlayerTabs = ({ selectedMark, onSelect }) => {
  return (
    <div className="tabs history-player-tabs" role="tablist">
      {[MARKS.X, MARKS.O].map((mark) => (
        <button
          key={mark}
          type="button"
          role="tab"
          className={`tab${mark === selectedMark ? " is-selected" : ""}`}
          aria-selected={mark === selectedMark}
          onClick={() => onSelect(mark)}
        >
          {`${getPlayerName(mark)} (${mark})`}
        </button>
      ))}
    </div>
  );
};

export default PlayerTabs;
