import { MARKS, OUTCOME, PHASES, ROLES } from "../../constants/game.js";
import { TEXT } from "../../constants/text.js";
import { getNextMark } from "../../utils/gameRules.js";

// The score is kept as "me" and "opponent", because a player can be X in one room and O in the next.
// A spectator has no side, so "me" is X for them.
function isMine(game, mark) {
  return game.role === ROLES.SPECTATOR ? mark === MARKS.X : mark === game.myMark;
}

export function addResult(score, outcome, game) {
  if (outcome.status === OUTCOME.DRAW) {
    return { ...score, draws: score.draws + 1 };
  }
  return isMine(game, outcome.mark)
    ? { ...score, me: score.me + 1 }
    : { ...score, opponent: score.opponent + 1 };
}

export function getPlayerLabel(game, mark) {
  if (game.role === ROLES.SPECTATOR) {
    return mark === MARKS.X ? TEXT.PLAYER_ONE : TEXT.PLAYER_TWO;
  }
  if (mark !== game.myMark) {
    return TEXT.OPPONENT;
  }
  return `${TEXT.YOU} (${game.player.name})`;
}

export function getScoreboardPlayers(game) {
  const toCard = (mark) => ({
    name: getPlayerLabel(game, mark),
    detail: TEXT.PLAYS(mark),
    score: isMine(game, mark) ? game.score.me : game.score.opponent,
  });
  return { [MARKS.X]: toCard(MARKS.X), [MARKS.O]: toCard(MARKS.O) };
}

export function isLive(game, outcome) {
  return game.phase === PHASES.PLAYING && outcome.status === OUTCOME.PLAYING;
}

export function isMyTurn(game, outcome) {
  return game.role === ROLES.PLAYER && isLive(game, outcome) && getNextMark(game.cells) === game.myMark;
}

export function getTurnInfo(game, outcome) {
  if (!isLive(game, outcome)) {
    return { title: TEXT.TURN_OVER, hint: TEXT.TURN_OVER_HINT, tone: "neutral" };
  }
  const turnMark = getNextMark(game.cells);
  const tone = turnMark.toLowerCase();
  if (game.role === ROLES.SPECTATOR) {
    return { title: TEXT.TURN_SPECTATOR(turnMark), hint: TEXT.TURN_SPECTATOR_HINT, tone };
  }
  if (turnMark === game.myMark) {
    return { title: TEXT.TURN_YOURS, hint: TEXT.TURN_YOURS_HINT(game.myMark), tone };
  }
  return { title: TEXT.TURN_THEIRS, hint: TEXT.TURN_THEIRS_HINT, tone: `${tone} is-waiting` };
}

export function getResultText(game, outcome) {
  const isSpectator = game.role === ROLES.SPECTATOR;
  if (outcome.status === OUTCOME.DRAW) {
    const message = isSpectator ? TEXT.RESULT_SPECTATOR_MSG : `${TEXT.RESULT_DRAW_MSG} ${TEXT.RESULT_NEXT_MSG}`;
    return { badge: "=", tone: "draw", title: TEXT.RESULT_DRAW, message };
  }
  if (isSpectator) {
    const title = TEXT.RESULT_PLAYER_WINS(`${getPlayerLabel(game, outcome.mark)} (${outcome.mark})`);
    return { badge: outcome.mark, tone: outcome.mark.toLowerCase(), title, message: TEXT.RESULT_SPECTATOR_MSG };
  }
  const badge = game.myMark;
  if (outcome.mark === game.myMark) {
    return { badge, tone: badge.toLowerCase(), title: TEXT.RESULT_WIN, message: `${TEXT.RESULT_WIN_MSG} ${TEXT.RESULT_NEXT_MSG}` };
  }
  return { badge, tone: "lose", title: TEXT.RESULT_LOSE, message: `${TEXT.RESULT_LOSE_MSG} ${TEXT.RESULT_NEXT_MSG}` };
}
