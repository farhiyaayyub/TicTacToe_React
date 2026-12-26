import { get } from "./client.js";

// GET /players/{playerid}/games, one page at a time. The Spring Boot web service reads "limit" and
// the first (Java 8) web service reads "size", so both are sent and each server uses its own.
export function getPlayerGames(playerid, page, limit) {
  return get(`/players/${playerid}/games?page=${page}&limit=${limit}&size=${limit}`);
}
