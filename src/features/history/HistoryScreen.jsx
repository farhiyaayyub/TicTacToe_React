import { useState } from "react";
import { HISTORY_PAGE_SIZE, MARKS } from "../../constants/game.js";
import { TEXT } from "../../constants/text.js";
import GamesTable from "./components/GamesTable.jsx";
import MovesTable from "./components/MovesTable.jsx";
import PlayerTabs from "./components/PlayerTabs.jsx";
import ReplayBoard from "./components/ReplayBoard.jsx";
import RoomSearchForm from "./components/RoomSearchForm.jsx";
import { findRoomGames } from "./historyRows.js";
import useGameMoves from "./hooks/useGameMoves.js";
import usePlayerGames from "./hooks/usePlayerGames.js";
import useReplay from "./hooks/useReplay.js";

function getMovesTitle(game) {
  return game.round ? TEXT.HISTORY_ROUND_MOVES(game.room, game.round) : TEXT.HISTORY_MOVES;
}

// Two views that each fit on one screen: the list of games, and one game (replay + moves).
const HistoryScreen = ({ onBack }) => {
  const [playerMark, setPlayerMark] = useState(MARKS.X);
  const [page, setPage] = useState(1);
  const [roomSearch, setRoomSearch] = useState(null); // null while showing "Your games"
  const [roomPage, setRoomPage] = useState(1);
  const [selectedGame, setSelectedGame] = useState(null);
  const [viewedId, setViewedId] = useState("");
  const myGames = usePlayerGames(playerMark, page);
  const { moves, message: movesMessage } = useGameMoves(selectedGame?.gameid ?? "");
  const { step, restart } = useReplay(moves);

  const choosePlayer = (mark) => {
    setPlayerMark(mark);
    setPage(1);
  };

  // Every saved round of a room, 5 per page (see findRoomGames).
  const searchRoom = async (code) => {
    setRoomPage(1);
    setRoomSearch({ code, games: [], message: TEXT.HISTORY_LOADING });
    const result = await findRoomGames(code);
    const message = result.ok && result.games.length === 0 ? TEXT.HISTORY_ROOM_EMPTY(code) : result.msg;
    setRoomSearch({ code, games: result.games, message });
  };

  const openGame = (game) => {
    setViewedId(game.gameid);
    setSelectedGame(game);
  };

  const roomStart = (roomPage - 1) * HISTORY_PAGE_SIZE;
  const list = roomSearch
    ? {
        games: roomSearch.games.slice(roomStart, roomStart + HISTORY_PAGE_SIZE),
        total: roomSearch.games.length,
        message: roomSearch.message,
      }
    : myGames;

  return (
    <section id="history-screen" className="screen history-screen">
      <div className="history-card">
        <div className="history-header">
          <div>
            <h2 className="history-title">{TEXT.HISTORY_TITLE}</h2>
            {!selectedGame && <p className="history-intro">{TEXT.HISTORY_SUBTITLE}</p>}
          </div>
          <button type="button" className="btn btn-secondary btn-small history-back" onClick={onBack}>
            {TEXT.BACK}
          </button>
        </div>

        {selectedGame ? (
          <div className="history-view history-game">
            <div className="history-list-head">
              <h3 className="history-subtitle">{getMovesTitle(selectedGame)}</h3>
              <button type="button" className="btn btn-secondary btn-small" onClick={() => setSelectedGame(null)}>
                {TEXT.HISTORY_ALL_GAMES}
              </button>
            </div>
            {movesMessage && (
              <p className="history-status" role="status">
                {movesMessage}
              </p>
            )}
            {moves.length > 0 && (
              <div className="history-game-body">
                <ReplayBoard moves={moves} step={step} onReplay={restart} />
                <MovesTable moves={moves} currentStep={step} />
              </div>
            )}
          </div>
        ) : (
          <div className="history-view history-list">
            <RoomSearchForm onSearch={searchRoom} />

            <div className="history-list-head">
              <h3 className="history-subtitle">
                {roomSearch ? TEXT.HISTORY_ROOM_GAMES(roomSearch.code) : TEXT.HISTORY_MY_GAMES}
              </h3>
              {roomSearch && (
                <button type="button" className="btn btn-secondary btn-small" onClick={() => setRoomSearch(null)}>
                  {TEXT.HISTORY_SHOW_MINE}
                </button>
              )}
            </div>

            {!roomSearch && <PlayerTabs selectedMark={playerMark} onSelect={choosePlayer} />}

            {list.message && (
              <p className="history-status history-list-status" role="status">
                {list.message}
              </p>
            )}
            {list.games.length > 0 && (
              <GamesTable
                games={list.games}
                page={roomSearch ? roomPage : page}
                total={list.total}
                pageSize={HISTORY_PAGE_SIZE}
                selectedId={viewedId}
                onPage={roomSearch ? setRoomPage : setPage}
                onSelect={openGame}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default HistoryScreen;
