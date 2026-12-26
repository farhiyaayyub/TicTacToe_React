import { useEffect, useState } from "react";
import { TEXT } from "../../../constants/text.js";
import { getSavedPlayerIds } from "../../../utils/players.js";
import { findPlayerGames } from "../historyRows.js";

const LOADING = Object.freeze({ games: [], message: TEXT.HISTORY_LOADING });

// The saved games of this browser's players. reload() asks the web service again.
const useMyGames = () => {
  const [run, setRun] = useState(0);
  const [result, setResult] = useState({ run: -1, ...LOADING });

  useEffect(() => {
    let isIgnored = false;
    findPlayerGames(getSavedPlayerIds()).then((found) => {
      if (isIgnored) {
        return;
      }
      const message = found.ok && found.games.length === 0 ? TEXT.HISTORY_NO_GAMES : found.msg;
      setResult({ run, games: found.games, message });
    });
    return () => {
      isIgnored = true;
    };
  }, [run]);

  return { ...(result.run === run ? result : LOADING), reload: () => setRun((current) => current + 1) };
};

export default useMyGames;
