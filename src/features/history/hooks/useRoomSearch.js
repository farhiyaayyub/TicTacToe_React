import { useEffect, useState } from "react";
import { TEXT } from "../../../constants/text.js";
import { findRoomGames } from "../historyRows.js";

const useRoomSearch = () => {
  const [query, setQuery] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!query) {
      return undefined;
    }
    let isIgnored = false;
    findRoomGames(query.code).then((found) => {
      if (isIgnored) {
        return;
      }
      const message = found.ok && found.games.length === 0 ? TEXT.HISTORY_ROOM_EMPTY(query.code) : found.msg;
      setResult({ query, games: found.games, message });
    });
    return () => {
      isIgnored = true;
    };
  }, [query]);

  const search = (code) => setQuery({ code });
  const clear = () => setQuery(null);

  if (!query) {
    return { roomSearch: null, search, clear };
  }
  const isLoaded = result?.query === query;
  const current = isLoaded ? result : { games: [], message: TEXT.HISTORY_LOADING };
  return { roomSearch: { code: query.code, games: current.games, message: current.message }, search, clear };
};

export default useRoomSearch;
