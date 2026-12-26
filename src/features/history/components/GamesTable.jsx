import { TEXT } from "../../../constants/text.js";

const NO_VALUE = "—";
const COLUMNS = [TEXT.COL_ROOM, TEXT.COL_ROUND, TEXT.COL_GAME];

const GamesTable = ({ games, page, total, pageSize, selectedId, onPage, onSelect }) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="history-block">
      <table className="history-table">
        <thead>
          <tr>
            {COLUMNS.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
            <th scope="col" aria-label={TEXT.VIEW} />
          </tr>
        </thead>
        <tbody>
          {games.map((game) => (
            <tr key={game.gameid} className={game.gameid === selectedId ? "is-selected" : undefined}>
              <td>{game.room ?? NO_VALUE}</td>
              <td>{game.round ?? NO_VALUE}</td>
              <td className="history-id" title={game.gameid}>
                {game.gameid}
              </td>
              <td>
                <button type="button" className="btn btn-secondary btn-small" onClick={() => onSelect(game)}>
                  {TEXT.VIEW}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="history-pager">
        <button
          type="button"
          className="btn btn-secondary btn-small"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          {TEXT.PREV}
        </button>
        <span className="history-page-text">{TEXT.PAGE_OF(page, pages)}</span>
        <button
          type="button"
          className="btn btn-secondary btn-small"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          {TEXT.NEXT}
        </button>
      </div>
    </div>
  );
};

export default GamesTable;
