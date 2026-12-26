import { SERVLET_BASE_URL } from "../config.js";
import { SERVER_REPLY } from "../constants/game.js";
import { ERRORS } from "../constants/text.js";

// The Payara game servlets answer with plain text, for example "X", "[TAKEN]" or "X:O:::::::".
// Every call throws an Error with a message for the UI when the server cannot be reached.

function buildUrl(endpoint, params) {
  return `${SERVLET_BASE_URL}/${endpoint}?${new URLSearchParams(params)}`;
}

async function request(endpoint, params) {
  let response;
  try {
    response = await fetch(buildUrl(endpoint, params), { cache: "no-store" });
  } catch (error) {
    throw new Error(ERRORS.GAME_SERVER_DOWN, { cause: error });
  }
  if (!response.ok) {
    throw new Error(ERRORS.GAME_SERVER_DOWN);
  }
  return (await response.text()).trim();
}

// Joins the room: the first player gets "X", the second "O", a full room "[GAME ALREADY STARTED]".
export function createGame(key) {
  return request("createGame", { key });
}

// Returns the board after the move, or "[TAKEN]".
export function move(key, mark, x, y) {
  return request("move", { key, tile: mark, x, y });
}

export function resetGame(key) {
  return request("reset", { key });
}

export async function isGameStarted(key) {
  return (await request("check", { key })) === SERVER_REPLY.TRUE;
}

// Returns the board, or "[GAME NOT YET STARTED]" when the room is gone.
export function getBoard(key) {
  return request("board", { key });
}

// Used while the tab closes: keepalive lets the request finish after the page is gone.
export function resetGameOnExit(key) {
  fetch(buildUrl("reset", { key }), { cache: "no-store", keepalive: true }).catch(() => {});
}
