import { MARKS } from "../constants/game.js";

const Mark = ({ mark }) => {
  return (
    <svg className={`mark mark-${mark.toLowerCase()}`} viewBox="0 0 100 100" aria-hidden="true">
      {mark === MARKS.X ? (
        <>
          <line x1="20" y1="20" x2="80" y2="80" pathLength="100" />
          <line x1="80" y1="20" x2="20" y2="80" pathLength="100" />
        </>
      ) : (
        <circle cx="50" cy="50" r="31" pathLength="100" />
      )}
    </svg>
  );
};

export default Mark;
