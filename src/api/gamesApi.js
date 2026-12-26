import { CELL_COUNT } from "../constants/game.js";
import { get, post } from "./client.js";

export function saveMove(move) {
  return post("/games/save", move);
}

export function getGameMoves(gameid) {
  return get(`/games/${gameid}?page=1&limit=${CELL_COUNT}`);
}
