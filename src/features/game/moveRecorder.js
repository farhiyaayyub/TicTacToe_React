import * as gamesApi from "../../api/gamesApi.js";
import { formatDateTime } from "../../utils/dates.js";
import { gameIdFor } from "../../utils/gameId.js";
import { rememberGame } from "../../utils/gameRooms.js";

// Saves moves to the Tic Tac Toe web service, like MoveRecorder of the vanilla app.

// A room code that already has saved moves is refused, so old history is never mixed with a new game.
export async function wasUsed(key) {
  const result = await gamesApi.getGameMoves(await gameIdFor(key));
  return result.ok && result.data.list.length > 0;
}

// POST /games/save after every move of this player.
export async function recordMove({ key, player, symbol, location }) {
  const gameid = await gameIdFor(key);
  rememberGame(gameid, key);
  return gamesApi.saveMove({
    gameid,
    playerid: player.id,
    playerName: player.name,
    symbol,
    location,
    datesave: formatDateTime(new Date()),
  });
}
