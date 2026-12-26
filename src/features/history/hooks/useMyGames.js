import { useEffect, useState } from "react";
import { TEXT } from "../../../constants/text.js";
import { getSavedPlayerIds } from "../../../utils/players.js";
import { findPlayerGames } from "../historyRows.js";

const LOADING = Object.freeze({ games: [], message: TEXT.HISTORY_LOADING });

const useMyGames = () => {
  const [loadCount, setLoadCount] = useState(0);
  const [result, setResult] = useState({ loadCount: -1, ...LOADING });

  useEffect(() => {
    let isIgnored = false;
    findPlayerGames(getSavedPlayerIds()).then((found) => {
      if (isIgnored) {
        return;
      }
      const message = found.ok && found.games.length === 0 ? TEXT.HISTORY_NO_GAMES : found.msg;
      setResult({ loadCount, games: found.games, message });
    });
    return () => {
      isIgnored = true;
    };
  }, [loadCount]);

  const isLoaded = result.loadCount === loadCount;
  const reload = () => setLoadCount((current) => current + 1);
  return { ...(isLoaded ? result : LOADING), reload };
};

export default useMyGames;
