import { readJson, writeJson } from "./storage.js";

const ROUNDS_KEY = "ttt-game-rounds";

// The web service does not know round numbers, so the browser remembers the round of each game.
export function rememberRound(gameid, round) {
  const rounds = readRounds();
  if (rounds[gameid] !== round) {
    writeJson(ROUNDS_KEY, { ...rounds, [gameid]: round });
  }
}

export function readRounds() {
  const rounds = readJson(ROUNDS_KEY);
  return rounds && typeof rounds === "object" ? rounds : {};
}
