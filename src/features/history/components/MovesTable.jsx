import { TEXT } from "../../../constants/text.js";
import { getPlayerName } from "../../../utils/players.js";

const COLUMNS = [TEXT.COL_NUMBER, TEXT.COL_PLAYER, TEXT.COL_SYMBOL, TEXT.COL_CELL, TEXT.COL_DATE];

const MovesTable = ({ moves, currentStep }) => {
  return (
    <table className="history-table">
      <thead>
        <tr>
          {COLUMNS.map((label) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {moves.map((move, index) => (
          // A cell can be played only once in a game, so the location is a stable key.
          <tr
            key={move.location}
            className={`is-${move.symbol.toLowerCase()}${index === currentStep - 1 ? " is-current" : ""}`}
          >
            <td>{index + 1}</td>
            <td>{move.playerName || getPlayerName(move.symbol)}</td>
            <td>{move.symbol}</td>
            <td>{move.location}</td>
            <td>{move.datesave}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default MovesTable;
