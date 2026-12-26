import { CELL_COUNT } from "../constants/game.js";
import { postJson, request } from "./apiClient.js";

const encode = encodeURIComponent;

// POST /rooms: the creator is Player 1 (X). The web service makes the room code.
export function createRoom(player) {
  return request("/rooms", postJson({ playerid: player.id, playerName: player.name }));
}

// POST /rooms/{roomcode}/join: the second player is Player 2 (O).
export function joinRoom(roomCode, player) {
  return request(`/rooms/${encode(roomCode)}/join`, postJson({ playerid: player.id, playerName: player.name }));
}

export function getRoom(roomCode) {
  return request(`/rooms/${encode(roomCode)}`);
}

export function getBoard(gameid) {
  return request(`/games/${encode(gameid)}/board`);
}

// POST /games/save after every move.
export function saveMove(move) {
  return request("/games/save", postJson(move));
}

// GET /players/{playerid}/games, one page at a time.
export function getPlayerGames(playerid, page, limit) {
  return request(`/players/${encode(playerid)}/games?page=${page}&limit=${limit}`);
}

// GET /games/{gameid}. A game has at most 9 moves, so one page holds all of them.
export function getGameMoves(gameid) {
  return request(`/games/${encode(gameid)}?page=1&limit=${CELL_COUNT}`);
}
