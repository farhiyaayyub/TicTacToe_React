import { useEffect, useState } from "react";
import { getGameMoves } from "../../../api/gamesApi.js";
import { TEXT } from "../../../constants/text.js";
import { sortByDateSave } from "../../../utils/dates.js";

const NO_MOVES = Object.freeze([]);
const LOADING = Object.freeze({ moves: NO_MOVES, message: TEXT.HISTORY_LOADING });

// GET /games/{gameid}, then the moves in ascending datesave order.
const useGameMoves = (gameid) => {
  const [result, setResult] = useState({ gameid: "", ...LOADING });

  useEffect(() => {
    if (!gameid) {
      return undefined;
    }
    let isIgnored = false;
    getGameMoves(gameid).then((response) => {
      if (isIgnored) {
        return;
      }
      if (response.ok) {
        setResult({ gameid, moves: sortByDateSave(response.data.list), message: "" });
      } else {
        setResult({ gameid, moves: NO_MOVES, message: response.msg });
      }
    });
    return () => {
      isIgnored = true;
    };
  }, [gameid]);

  return result.gameid === gameid ? result : LOADING;
};

export default useGameMoves;
