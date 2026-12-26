import { MARKS, OUTCOME, PHASES, ROLES } from "../../constants/game.js";
import { TEXT } from "../../constants/text.js";
import { getNextMark } from "../../utils/gameRules.js";

// What the game screen shows for the current state: names, scores, turn text and result text.

export function getPlayerLabel(game, mark) {
  if (game.role === ROLES.SPECTATOR) {
    return mark === MARKS.X ? TEXT.PLAYER_ONE : TEXT.PLAYER_TWO;
  }
  if (mark !== game.myMark) {
    return TEXT.OPPONENT;
  }
  return game.player.name ? `${TEXT.YOU} (${game.player.name})` : TEXT.YOU;
}

export function getScoreboardPlayers(game) {
  const toCard = (mark) => ({ name: getPlayerLabel(game, mark), detail: TEXT.PLAYS(mark), score: game.score[mark] });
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
  if (outcome.status === OUTCOME.DRAW) {
    return { badge: "=", tone: "draw", title: TEXT.RESULT_DRAW, message: TEXT.RESULT_DRAW_MSG };
  }
  if (game.role === ROLES.SPECTATOR) {
    const title = TEXT.RESULT_PLAYER_WINS(`${getPlayerLabel(game, outcome.mark)} (${outcome.mark})`);
    return { badge: outcome.mark, tone: outcome.mark.toLowerCase(), title, message: TEXT.RESULT_SPECTATOR_MSG };
  }
  const badge = game.myMark;
  if (outcome.mark === game.myMark) {
    return { badge, tone: badge.toLowerCase(), title: TEXT.RESULT_WIN, message: TEXT.RESULT_WIN_MSG };
  }
  return { badge, tone: "lose", title: TEXT.RESULT_LOSE, message: TEXT.RESULT_LOSE_MSG };
}
