import { useState } from "react";
import Toast from "./components/Toast.jsx";
import { HOME_MODES, PHASES, ROLES } from "./constants/game.js";
import { TEXT } from "./constants/text.js";
import LeaveModal from "./features/game/components/LeaveModal.jsx";
import ResultModal from "./features/game/components/ResultModal.jsx";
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
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const { game, outcome, shakingIndex, ...actions } = useGame(setToast);
  const { phase, role, resultVisible } = game;

  const handleHomeSubmit = (mode, roomCode) => {
    if (mode === "join") {
      return actions.joinRoom(roomCode);
    }
    if (mode === "watch") {
      return actions.watchRoom(roomCode);
    }
    return actions.createRoom();
  };

  const copyRoomCode = async (roomCode) => {
    await copyText(roomCode);
    setToast(createToast(TEXT.COPIED));
  };

  // A spectator leaves right away. A player is asked first.
  const requestLeave = () => {
    if (role === ROLES.SPECTATOR) {
      actions.leaveGame();
    } else {
      setIsLeaveOpen(true);
    }
  };

  const confirmLeave = () => {
    setIsLeaveOpen(false);
    actions.leaveGame();
  };

  const joinNextRoom = () => {
    actions.joinNextRoom();
    setHomeMode("join");
  };

  const isGameScreen = phase === PHASES.PLAYING || phase === PHASES.ROUND_OVER;

  return (
    <main id="app-container" className="app">
      {phase === PHASES.HOME && !isHistoryOpen && (
        <HomeScreen
          mode={homeMode}
          onModeChange={setHomeMode}
          onSubmit={handleHomeSubmit}
          onHistory={() => setIsHistoryOpen(true)}
        />
      )}

      {phase === PHASES.HOME && isHistoryOpen && <HistoryScreen onBack={() => setIsHistoryOpen(false)} />}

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
          onLeave={requestLeave}
        />
      )}

      {phase === PHASES.ROUND_OVER && resultVisible && !isLeaveOpen && (
        <ResultModal
          game={game}
          outcome={outcome}
          onPlayAgain={actions.playAgain}
          onJoinNext={joinNextRoom}
          onLeave={requestLeave}
          onKeepWatching={actions.dismissResult}
        />
      )}

      {isLeaveOpen && <LeaveModal onStay={() => setIsLeaveOpen(false)} onLeave={confirmLeave} />}

      <Toast toast={toast} />
    </main>
  );
};

export default App;
