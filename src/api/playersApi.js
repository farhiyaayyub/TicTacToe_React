import { get } from "./client.js";

export function getPlayerGames(playerid, page, limit) {
  return get(`/players/${playerid}/games?page=${page}&limit=${limit}&size=${limit}`);
}
