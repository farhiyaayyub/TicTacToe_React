import { get, post } from "./client.js";

// POST /rooms: the creator is Player 1 (X). The web service makes the room code.
export function createRoom(player) {
  return post("/rooms", { playerid: player.id, playerName: player.name });
}

// POST /rooms/{roomcode}/join: the second player is Player 2 (O).
export function joinRoom(roomCode, player) {
  return post(`/rooms/${roomCode}/join`, { playerid: player.id, playerName: player.name });
}

export function getRoom(roomCode) {
  return get(`/rooms/${roomCode}`);
}
