import { useEffect, useState } from "react";
import { getPlayerGames } from "../../../api/playersApi.js";
import { HISTORY_PAGE_SIZE } from "../../../constants/game.js";
import { TEXT } from "../../../constants/text.js";
import { getSavedPlayerId } from "../../../utils/players.js";
import { toGameRows } from "../historyRows.js";

const NO_GAMES = Object.freeze({ games: [], total: 0, message: TEXT.HISTORY_NO_GAMES });
const LOADING = Object.freeze({ games: [], total: 0, message: TEXT.HISTORY_LOADING });

// GET /players/{playerid}/games for one seat (X or O) and one page.
const usePlayerGames = (mark, page) => {
  const playerid = getSavedPlayerId(mark);
  const key = `${playerid}-${page}`;
  const [result, setResult] = useState({ key: "", ...LOADING });

  useEffect(() => {
    if (!playerid) {
      return undefined;
    }
    let isIgnored = false;
    getPlayerGames(playerid, page, HISTORY_PAGE_SIZE).then((response) => {
      if (isIgnored) {
        return;
      }
      if (response.status === 404) {
        setResult({ key, ...NO_GAMES });
      } else if (!response.ok) {
        setResult({ key, games: [], total: 0, message: response.msg });
      } else {
        const gameids = response.data.list.map((game) => game.gameid);
        setResult({ key, games: toGameRows(gameids), total: response.data.total, message: "" });
      }
    });
    return () => {
      isIgnored = true;
    };
  }, [playerid, page, key]);

  if (!playerid) {
    return NO_GAMES;
  }
  return result.key === key ? result : LOADING;
};

export default usePlayerGames;
