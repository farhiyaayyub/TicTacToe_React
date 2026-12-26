import { getGameMoves } from "../../api/gamesApi.js";
import { MAX_EMPTY_ROUNDS, MAX_ROOM_ROUNDS } from "../../constants/game.js";
import { gameIdFor } from "../../utils/gameId.js";
import { readGameRooms } from "../../utils/gameRooms.js";
import { roomOf, roundKey, roundOf } from "../../utils/roomKey.js";

// One row of the games table. The room and round come from this browser (a gameid cannot be
// turned back into them), so a game saved somewhere else shows a dash.
export function toGameRows(gameids) {
  const rooms = readGameRooms();
  return gameids.map((gameid) => {
    const key = rooms[gameid];
    return { gameid, room: key ? roomOf(key) : null, round: key ? roundOf(key) : null };
  });
}

function hasMoves(result) {
  return result.ok && result.data.list.length > 0;
}

// Search by room code: the gameid comes from the room code and round, so work out the gameid of
// round 1, 2, 3 ... and call GET /games/{gameid} for each. Stops after 3 empty rounds in a row.
export async function findRoomGames(roomCode) {
  const games = [];
  let emptyRounds = 0;
  for (let round = 1; round <= MAX_ROOM_ROUNDS && emptyRounds < MAX_EMPTY_ROUNDS; round += 1) {
    const gameid = await gameIdFor(roundKey(roomCode, round));
    const result = await getGameMoves(gameid);
    if (hasMoves(result)) {
      games.push({ gameid, room: roomCode, round });
      emptyRounds = 0;
    } else if (result.status === 404) {
      emptyRounds += 1;
    } else {
      return { ok: false, msg: result.msg, games };
    }
  }
  return { ok: true, msg: "", games };
}
