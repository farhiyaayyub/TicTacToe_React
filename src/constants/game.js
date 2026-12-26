export const BOARD_SIZE = 3;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
export const EMPTY = "";
export const MARKS = Object.freeze({ X: "X", O: "O" });

export const WIN_LINES = Object.freeze([
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]);

export const OUTCOME = Object.freeze({ PLAYING: "playing", WIN: "win", DRAW: "draw" });
export const MOVE_ERROR = Object.freeze({ OVER: "over", TURN: "turn", TAKEN: "taken" });

export const ROOM_CODE_LENGTH = 8;
export const ROOM_CODE_PATTERN = /^[0-9A-F]{8}$/;
export const ROUND_SEPARATOR = "-R";
export const BOARD_SEPARATOR = ":";

// Same namespace as the vanilla app, so a room and round give the same gameid as before.
export const GAME_ID_NAMESPACE = "6f2c1d4e-8a3b-4c5d-9e7f-0a1b2c3d4e5f";
export const MAX_REMEMBERED_GAMES = 200;
export const MAX_WATCH_ROUNDS = 20;
export const MAX_ROOM_ROUNDS = 50;
export const MAX_EMPTY_ROUNDS = 3;

// Plain text answers of the Payara game servlets.
export const SERVER_REPLY = Object.freeze({
  ALREADY_STARTED: "[GAME ALREADY STARTED]",
  NOT_STARTED: "[GAME NOT YET STARTED]",
  TAKEN: "[TAKEN]",
  TRUE: "true",
});

export const ROLES = Object.freeze({ PLAYER: "player", SPECTATOR: "spectator" });

export const PHASES = Object.freeze({
  HOME: "home",
  LOBBY: "lobby",
  PLAYING: "playing",
  ROUND_OVER: "roundOver",
  REMATCH_WAIT: "rematchWait",
  RESTART_WAIT: "restartWait",
  ENDED: "ended",
});

// The phases where a player is still in a room on the server.
export const ACTIVE_PHASES = Object.freeze([
  PHASES.LOBBY,
  PHASES.PLAYING,
  PHASES.ROUND_OVER,
  PHASES.REMATCH_WAIT,
  PHASES.RESTART_WAIT,
]);

export const HOME_MODES = Object.freeze(["create", "join", "watch"]);

export const POLL_INTERVAL_MS = 1000;
export const LOBBY_READY_MS = 1400;
export const RESULT_DELAY_MS = 1200;
export const TOAST_MS = 2600;
export const REPLAY_STEP_MS = 2000;
export const MAX_FAILED_POLLS = 3;
export const MAX_MISSED_POLLS = 8;

export const HISTORY_PAGE_SIZE = 5;
// History asks for all games of a player in one call, then shows them 5 per page like the vanilla app.
export const HISTORY_FETCH_LIMIT = 500;
