import { CELL_COUNT } from "../constants/game.js";
import { get, post } from "./client.js";

// POST /games/save after every move.
export function saveMove(move) {
  return post("/games/save", move);
}

export function getBoard(gameid) {
  return get(`/games/${gameid}/board`);
}

// GET /games/{gameid}. A game has at most 9 moves, so one page holds all of them.
export function getGameMoves(gameid) {
  return get(`/games/${gameid}?page=1&limit=${CELL_COUNT}`);
}
