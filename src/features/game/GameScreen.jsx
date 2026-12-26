import Board from "../../components/Board.jsx";
import Scoreboard from "../../components/Scoreboard.jsx";
import { PHASES, ROLES } from "../../constants/game.js";
import { getNextMark } from "../../utils/gameRules.js";
import GameActions from "./components/GameActions.jsx";
import TopBar from "./components/TopBar.jsx";
import TurnBanner from "./components/TurnBanner.jsx";
import { getScoreboardPlayers, getTurnInfo, isLive, isMyTurn } from "./gameView.js";

const GameScreen = ({ game, outcome, shakingIndex, onCellClick, onShakeEnd, onCopy, onRestart, onLeave }) => {
  const isSpectator = game.role === ROLES.SPECTATOR;

  return (
    <section id="game-screen" className="screen game-screen">
      <TopBar roomCode={game.roomCode} round={game.round} isSpectator={isSpectator} onCopy={onCopy} />
      <Scoreboard
        players={getScoreboardPlayers(game)}
        draws={game.score.draws}
        activeMark={isLive(game, outcome) ? getNextMark(game.cells) : null}
      />
      <TurnBanner {...getTurnInfo(game, outcome)} />
      <Board
        cells={game.cells}
        winningLine={outcome.line}
        isMyTurn={isMyTurn(game, outcome)}
        previewMark={game.myMark || ""}
        shakingIndex={shakingIndex}
        onCellClick={isSpectator ? undefined : onCellClick}
        onShakeEnd={onShakeEnd}
      />
      <GameActions
        isSpectator={isSpectator}
        canRestart={game.phase === PHASES.PLAYING}
        onRestart={onRestart}
        onLeave={onLeave}
      />
    </section>
  );
};

export default GameScreen;
