import { useEffect, useState } from "react";
import { getGameMoves } from "../../api/gamesApi.js";
import { getPlayerGames } from "../../api/playersApi.js";
import { getRoom } from "../../api/roomsApi.js";
import GamesTable from "./components/GamesTable.jsx";
import MovesTable from "./components/MovesTable.jsx";
import ReplayBoard from "./components/ReplayBoard.jsx";
import { HISTORY_PAGE_SIZE, MARKS, ROOM_CODE_LENGTH } from "../../constants/game.js";
import { TEXT } from "../../constants/text.js";
import useReplay from "./hooks/useReplay.js";
import { sortByDateSave } from "../../utils/dates.js";
import { readRounds } from "../../utils/gameRounds.js";
import { getPlayerName, getSavedPlayerId } from "../../utils/players.js";
import { normalizeRoomCode, roomCodeOf, validateRoomCode } from "../../utils/roomCode.js";

const LIST_MODES = Object.freeze({ MINE: "mine", ROOM: "room" });
const EMPTY_LIST = Object.freeze({ games: [], total: 0, message: "" });
const EMPTY_MOVES = Object.freeze({ list: [], message: "" });

function toGameRow(gameid, rounds) {
  return { gameid, room: roomCodeOf(gameid), round: rounds[gameid] ?? null };
}

function getMovesTitle(game) {
  return game.round ? TEXT.HISTORY_ROUND_MOVES(game.room, game.round) : TEXT.HISTORY_ROOM_MOVES(game.room);
}

const HistoryScreen = ({ onBack }) => {
  const [listMode, setListMode] = useState(LIST_MODES.MINE);
  const [playerMark, setPlayerMark] = useState(MARKS.X);
  const [page, setPage] = useState(1);
  const [myGames, setMyGames] = useState(EMPTY_LIST);
  const [roomCode, setRoomCode] = useState("");
  const [roomError, setRoomError] = useState("");
  const [roomGames, setRoomGames] = useState({ ...EMPTY_LIST, code: "" });
  const [selectedGame, setSelectedGame] = useState(null);
  const [viewedId, setViewedId] = useState("");
  const [moves, setMoves] = useState(EMPTY_MOVES);
  const { step, restart } = useReplay(moves.list);

  // GET /players/{playerid}/games for the chosen seat and page.
  useEffect(() => {
    if (listMode !== LIST_MODES.MINE) {
      return undefined;
    }
    const playerid = getSavedPlayerId(playerMark);
    if (!playerid) {
      setMyGames({ ...EMPTY_LIST, message: TEXT.HISTORY_NO_GAMES });
      return undefined;
    }
    let isIgnored = false;
    setMyGames({ ...EMPTY_LIST, message: TEXT.HISTORY_LOADING });
    getPlayerGames(playerid, page, HISTORY_PAGE_SIZE).then((result) => {
      if (isIgnored) {
        return;
      }
      if (result.status === 404) {
        setMyGames({ ...EMPTY_LIST, message: TEXT.HISTORY_NO_GAMES });
      } else if (!result.ok) {
        setMyGames({ ...EMPTY_LIST, message: result.msg });
      } else {
        const rounds = readRounds();
        const games = result.data.list.map((game) => toGameRow(game.gameid, rounds));
        setMyGames({ games, total: result.data.total, message: "" });
      }
    });
    return () => {
      isIgnored = true;
    };
  }, [listMode, playerMark, page]);

  // GET /games/{gameid} for the chosen game, shown in ascending datesave order.
  useEffect(() => {
    if (!selectedGame) {
      return undefined;
    }
    let isIgnored = false;
    getGameMoves(selectedGame.gameid).then((result) => {
      if (isIgnored) {
        return;
      }
      if (result.ok) {
        setMoves({ list: sortByDateSave(result.data.list), message: "" });
      } else {
        setMoves({ ...EMPTY_MOVES, message: result.msg });
      }
    });
    return () => {
      isIgnored = true;
    };
  }, [selectedGame]);

  const choosePlayer = (mark) => {
    setPlayerMark(mark);
    setPage(1);
  };

  const showMyGames = () => {
    setRoomCode("");
    setRoomError("");
    setListMode(LIST_MODES.MINE);
  };

  const handleRoomCodeChange = (event) => {
    setRoomCode(event.target.value.toUpperCase());
    setRoomError("");
  };

  // GET /rooms/{roomcode}: a room has one game, so the search lists that game.
  const searchRoom = async (event) => {
    event.preventDefault();
    const code = normalizeRoomCode(roomCode);
    const error = validateRoomCode(code);
    setRoomError(error);
    if (error) {
      return;
    }
    setListMode(LIST_MODES.ROOM);
    setRoomGames({ ...EMPTY_LIST, code, message: TEXT.HISTORY_LOADING });
    const result = await getRoom(code);
    if (result.status === 404) {
      setRoomGames({ ...EMPTY_LIST, code, message: TEXT.HISTORY_ROOM_EMPTY(code) });
    } else if (!result.ok) {
      setRoomGames({ ...EMPTY_LIST, code, message: result.msg });
    } else {
      setRoomGames({ games: [toGameRow(result.data.room.gameid, readRounds())], total: 1, code, message: "" });
    }
  };

  const openGame = (game) => {
    setViewedId(game.gameid);
    setMoves({ ...EMPTY_MOVES, message: TEXT.HISTORY_LOADING });
    setSelectedGame(game);
  };

  const isMine = listMode === LIST_MODES.MINE;
  const list = isMine ? myGames : roomGames;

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
            {moves.message && (
              <p className="history-status" role="status">
                {moves.message}
              </p>
            )}
            {moves.list.length > 0 && (
              <div className="history-game-body">
                <ReplayBoard moves={moves.list} step={step} onReplay={restart} />
                <MovesTable moves={moves.list} currentStep={step} />
              </div>
            )}
          </div>
        ) : (
          <div className="history-view history-list">
            <form className="history-room-form" noValidate onSubmit={searchRoom}>
              <label className="form-label" htmlFor="history-room">
                {TEXT.HISTORY_ROOM_LABEL}
              </label>
              <div className="input-row">
                <input
                  id="history-room"
                  className={`key-input${roomError ? " has-error" : ""}`}
                  type="text"
                  value={roomCode}
                  maxLength={ROOM_CODE_LENGTH}
                  size={1}
                  autoComplete="off"
                  spellCheck={false}
                  autoCapitalize="characters"
                  placeholder={TEXT.HISTORY_ROOM_PLACEHOLDER}
                  aria-invalid={roomError !== ""}
                  aria-describedby="history-room-error"
                  onChange={handleRoomCodeChange}
                />
                <button type="submit" className="btn btn-primary">
                  {TEXT.HISTORY_SEARCH}
                </button>
              </div>
              <p id="history-room-error" className="form-error" role="alert">
                {roomError}
              </p>
            </form>

            <div className="history-list-head">
              <h3 className="history-subtitle">
                {isMine ? TEXT.HISTORY_MY_GAMES : TEXT.HISTORY_ROOM_GAMES(roomGames.code)}
              </h3>
              {!isMine && (
                <button type="button" className="btn btn-secondary btn-small" onClick={showMyGames}>
                  {TEXT.HISTORY_SHOW_MINE}
                </button>
              )}
            </div>

            {isMine && (
              <div className="tabs history-player-tabs" role="tablist">
                {[MARKS.X, MARKS.O].map((mark) => (
                  <button
                    key={mark}
                    type="button"
                    role="tab"
                    className={`tab${mark === playerMark ? " is-selected" : ""}`}
                    aria-selected={mark === playerMark}
                    onClick={() => choosePlayer(mark)}
                  >
                    {`${getPlayerName(mark)} (${mark})`}
                  </button>
                ))}
              </div>
            )}

            {list.message && (
              <p className="history-status history-list-status" role="status">
                {list.message}
              </p>
            )}
            {list.games.length > 0 && (
              <GamesTable
                games={list.games}
                page={isMine ? page : 1}
                total={list.total}
                pageSize={HISTORY_PAGE_SIZE}
                selectedId={viewedId}
                onPage={setPage}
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
