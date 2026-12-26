import { MAX_REMEMBERED_GAMES } from "../constants/game.js";
import { readJson, writeJson } from "./storage.js";

const GAME_ROOMS_KEY = "ttt-game-rooms";

// Remembers the round key of every game saved from this browser, because a gameid alone
// cannot be turned back into its room code and round.
export function rememberGame(gameid, key) {
  const rooms = readGameRooms();
  if (rooms[gameid] === key) {
    return;
  }
  const next = { ...rooms, [gameid]: key };
  const ids = Object.keys(next);
  ids.slice(0, Math.max(0, ids.length - MAX_REMEMBERED_GAMES)).forEach((id) => delete next[id]);
  writeJson(GAME_ROOMS_KEY, next);
}

export function readGameRooms() {
  const rooms = readJson(GAME_ROOMS_KEY);
  return rooms && typeof rooms === "object" ? rooms : {};
}
