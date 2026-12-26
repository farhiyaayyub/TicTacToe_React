import { SERVLET_BASE_URL } from "../config.js";
import { SERVER_REPLY } from "../constants/game.js";
import { ERRORS } from "../constants/text.js";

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

export function createGame(key) {
  return request("createGame", { key });
}

export function move(key, mark, x, y) {
  return request("move", { key, tile: mark, x, y });
}

export function resetGame(key) {
  return request("reset", { key });
}

export async function isGameStarted(key) {
  return (await request("check", { key })) === SERVER_REPLY.TRUE;
}

export function getBoard(key) {
  return request("board", { key });
}

export function resetGameOnExit(key) {
  fetch(buildUrl("reset", { key }), { cache: "no-store", keepalive: true }).catch(() => {});
}
