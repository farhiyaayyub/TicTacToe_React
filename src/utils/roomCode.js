import { ROOM_CODE_LENGTH, ROOM_CODE_PATTERN } from "../constants/game.js";
import { ERRORS } from "../constants/text.js";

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

// The web service makes the room code from the first 8 characters of the room's gameid.
export function roomCodeOf(gameid) {
  return String(gameid).slice(0, ROOM_CODE_LENGTH).toUpperCase();
}
