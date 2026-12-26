import { useState } from "react";
import Toast from "./components/Toast.jsx";
import { HOME_MODES, PHASES, ROLES } from "./constants/game.js";
import { TEXT } from "./constants/text.js";
import EndedModal from "./features/game/components/EndedModal.jsx";
import LeaveModal from "./features/game/components/LeaveModal.jsx";
import RestartModal from "./features/game/components/RestartModal.jsx";
import ResultModal from "./features/game/components/ResultModal.jsx";
import WaitingModal from "./features/game/components/WaitingModal.jsx";
import GameScreen from "./features/game/GameScreen.jsx";
import useGame from "./features/game/hooks/useGame.js";
import HistoryScreen from "./features/history/HistoryScreen.jsx";
import HomeScreen from "./features/home/HomeScreen.jsx";
import LobbyScreen from "./features/lobby/LobbyScreen.jsx";
import { copyText } from "./utils/clipboard.js";
import { createToast } from "./utils/toast.js";

// App holds the state the screens share and shows one screen at a time, based on the game phase.
const App = () => {
  const [toast, setToast] = useState(null);
  const [homeMode, setHomeMode] = useState(HOME_MODES[0]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [confirming, setConfirming] = useState(null); // "leave" | "restart" | null
  const { game, outcome, shakingIndex, ...actions } = useGame(setToast);
  const { phase, role, resultVisible } = game;
  const isSpectator = role === ROLES.SPECTATOR;

  const handleHomeSubmit = (mode, roomCode) => {
    if (mode === "join") {
      return actions.joinRoom(roomCode);
    }
    if (mode === "watch") {
      return actions.watchRoom(roomCode);
    }
    return actions.createRoom(roomCode);
  };

  const copyRoomCode = async (roomCode) => {
    await copyText(roomCode);
    setToast(createToast(TEXT.COPIED));
  };

  // A spectator leaves right away. A player is asked first.
  const requestLeave = () => {
    if (isSpectator) {
      actions.leaveGame();
    } else {
      setConfirming("leave");
    }
  };

  const confirmLeave = () => {
    setConfirming(null);
    actions.leaveGame();
  };

  const confirmRestart = () => {
    setConfirming(null);
    actions.restartRound();
  };

  const isHome = phase === PHASES.HOME;
  const isGameScreen = !isHome && phase !== PHASES.LOBBY;
  // A confirm box only shows while it still makes sense, and covers the game's own modals.
  const isLeaveOpen = confirming === "leave" && isGameScreen && phase !== PHASES.ENDED;
  const isRestartOpen = confirming === "restart" && phase === PHASES.PLAYING;
  const showsGameModal = !isLeaveOpen && !isRestartOpen;

  return (
    <main id="app-container" className="app">
      {isHome && !isHistoryOpen && (
        <HomeScreen
          mode={homeMode}
          onModeChange={setHomeMode}
          onSubmit={handleHomeSubmit}
          onHistory={() => setIsHistoryOpen(true)}
        />
      )}

      {isHome && isHistoryOpen && <HistoryScreen onBack={() => setIsHistoryOpen(false)} />}

      {phase === PHASES.LOBBY && (
        <LobbyScreen
          roomCode={game.roomCode}
          myMark={game.myMark}
          lobbyReady={game.lobbyReady}
          onCopy={copyRoomCode}
          onCancel={actions.leaveGame}
        />
      )}

      {isGameScreen && (
        <GameScreen
          game={game}
          outcome={outcome}
          shakingIndex={shakingIndex}
          onCellClick={actions.playCell}
          onShakeEnd={actions.clearShake}
          onCopy={copyRoomCode}
          onRestart={() => setConfirming("restart")}
          onLeave={requestLeave}
        />
      )}

      {showsGameModal && phase === PHASES.ROUND_OVER && resultVisible && (
        <ResultModal
          game={game}
          outcome={outcome}
          onPlayAgain={actions.playAgain}
          onLeave={requestLeave}
          onKeepWatching={actions.dismissResult}
        />
      )}
      {showsGameModal && phase === PHASES.REMATCH_WAIT && (
        <WaitingModal title={TEXT.REMATCH_TITLE} message={TEXT.REMATCH_MSG} onLeave={actions.leaveGame} />
      )}
      {showsGameModal && phase === PHASES.RESTART_WAIT && (
        <WaitingModal title={TEXT.RESTART_TITLE} message={TEXT.RESTART_MSG} onLeave={actions.leaveGame} />
      )}
      {phase === PHASES.ENDED && <EndedModal isSpectator={isSpectator} onBackHome={actions.leaveGame} />}

      {isLeaveOpen && <LeaveModal onStay={() => setConfirming(null)} onLeave={confirmLeave} />}
      {isRestartOpen && <RestartModal onCancel={() => setConfirming(null)} onRestart={confirmRestart} />}

      <Toast toast={toast} />
    </main>
  );
};

export default App;
