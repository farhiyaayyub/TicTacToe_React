import { readRounds } from "../../utils/gameRounds.js";
import { roomCodeOf } from "../../utils/roomCode.js";

// One row of the games table: the room code comes from the gameid, the round from this browser.
export function toGameRows(gameids) {
  const rounds = readRounds();
  return gameids.map((gameid) => ({ gameid, room: roomCodeOf(gameid), round: rounds[gameid] ?? null }));
}
