import { ROOM_CODE_LENGTH, ROOM_CODE_PATTERN, ROUND_SEPARATOR } from "../constants/game.js";
import { ERRORS } from "../constants/text.js";

// The servlets know a game by its key. Round 1 uses the room code, later rounds add "-R2", "-R3"...

export function normalizeRoomCode(rawCode) {
  return String(rawCode).trim().toUpperCase();
}

export function validateRoomCode(code) {
  if (code.length === 0) {
    return ERRORS.CODE_REQUIRED;
  }
  if (!ROOM_CODE_PATTERN.test(code)) {
    return ERRORS.CODE_INVALID;
  }
  return "";
}

// The first 8 characters of a random UUID, for example "3F9A1C7B".
export function generateRoomCode() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, ROOM_CODE_LENGTH).toUpperCase();
}

export function roundKey(roomCode, round) {
  return round === 1 ? roomCode : `${roomCode}${ROUND_SEPARATOR}${round}`;
}

export function roomOf(key) {
  return String(key).split(ROUND_SEPARATOR)[0];
}

export function roundOf(key) {
  const round = Number(String(key).split(ROUND_SEPARATOR)[1]);
  return Number.isInteger(round) && round > 1 ? round : 1;
}
