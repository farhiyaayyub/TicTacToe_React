import { get } from "./client.js";

// GET /players/{playerid}/games, one page at a time.
export function getPlayerGames(playerid, page, limit) {
  return get(`/players/${playerid}/games?page=${page}&limit=${limit}`);
}
