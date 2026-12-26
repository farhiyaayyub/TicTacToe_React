import { MARKS } from "../constants/game.js";
import { TEXT } from "../constants/text.js";
import { readJson, writeJson } from "./storage.js";

const PLAYER_IDS_KEY = "ttt-player-ids";
const NAMES = Object.freeze({ [MARKS.X]: TEXT.PLAYER_ONE, [MARKS.O]: TEXT.PLAYER_TWO });

function readIds() {
  const ids = readJson(PLAYER_IDS_KEY);
  return ids && typeof ids === "object" ? ids : {};
}

export function getPlayerName(mark) {
  return NAMES[mark];
}

// One playerid per seat, kept in this browser, so two windows of the same browser can play X and O.
export function getPlayer(mark) {
  const ids = readIds();
  const id = ids[mark] || crypto.randomUUID();
  if (!ids[mark]) {
    writeJson(PLAYER_IDS_KEY, { ...ids, [mark]: id });
  }
  return { id, name: NAMES[mark] };
}

// The playerids of this browser (Player 1 and Player 2), for History.
export function getSavedPlayerIds() {
  return Object.values(readIds()).filter(Boolean);
}
