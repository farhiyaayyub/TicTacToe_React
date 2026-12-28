import * as gamesApi from "../../api/gamesApi.js";
import { formatDateTime } from "../../utils/dates.js";
import { gameIdFor } from "../../utils/gameId.js";
import { rememberGame } from "../../utils/gameRooms.js";

export async function wasUsed(key) {
  const result = await gamesApi.getGameMoves(await gameIdFor(key));
  if (result.status === 404) {
    return false;
  }
  if (!result.ok) {
    throw new Error(result.msg);
  }
  return result.data.list.length > 0;
}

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
