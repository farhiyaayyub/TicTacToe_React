import { getGameMoves } from "../../api/gamesApi.js";
import { getPlayerGames } from "../../api/playersApi.js";
import { HISTORY_FETCH_LIMIT, MAX_EMPTY_ROUNDS, MAX_ROOM_ROUNDS } from "../../constants/game.js";
import { gameIdFor } from "../../utils/gameId.js";
import { readGameRooms } from "../../utils/gameRooms.js";
import { roomOf, roundKey, roundOf } from "../../utils/roomKey.js";

// One row of the games table. The room and round come from this browser (a gameid cannot be
// turned back into them), so a game saved somewhere else shows a dash.
function toGameRow(gameid, key) {
  return { gameid, room: key ? roomOf(key) : null, round: key ? roundOf(key) : null };
}

// Your games: GET /players/{playerid}/games for Player 1 and Player 2 of this browser, newest first.
// A 404 means that player has no saved games yet.
export async function findPlayerGames(playerIds) {
  const savedIds = [];
  for (const playerId of playerIds) {
    const result = await getPlayerGames(playerId, 1, HISTORY_FETCH_LIMIT);
    if (result.status === 404) {
      continue;
    }
    if (!result.ok) {
      return { ok: false, msg: result.msg, games: [] };
    }
    result.data.list.forEach((game) => savedIds.push(game.gameid));
  }
  const saved = new Set(savedIds);
  const rooms = readGameRooms();
  const known = Object.keys(rooms).reverse().filter((gameid) => saved.has(gameid));
  const unknown = [...saved].filter((gameid) => !rooms[gameid]).reverse();
  return { ok: true, msg: "", games: [...known, ...unknown].map((gameid) => toGameRow(gameid, rooms[gameid])) };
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
