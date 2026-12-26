import { useState } from "react";
import HowToPlay from "./features/home/components/HowToPlay.jsx";
import Modal from "./components/Modal.jsx";
import ResultModal from "./features/game/components/ResultModal.jsx";
import Toast from "./components/Toast.jsx";
import { HOME_MODES, PHASES, ROLES } from "./constants/game.js";
import { TEXT } from "./constants/text.js";
import useGame from "./features/game/hooks/useGame.js";
import GameScreen from "./features/game/GameScreen.jsx";
import HistoryScreen from "./features/history/HistoryScreen.jsx";
import HomeScreen from "./features/home/HomeScreen.jsx";
import LobbyScreen from "./features/lobby/LobbyScreen.jsx";
import { copyText } from "./utils/clipboard.js";
import { createToast } from "./utils/toast.js";

const App = () => {
  const [toast, setToast] = useState(null);
  const [homeMode, setHomeMode] = useState(HOME_MODES[0]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const {
    game,
    outcome,
    shakingIndex,
    clearShake,
    createRoom,
    joinRoom,
    watchRoom,
    playCell,
    playAgain,
    joinNextRoom,
    leaveGame,
    dismissResult,
  } = useGame(setToast);

  const handleHomeSubmit = (mode, roomCode) => {
    if (mode === "join") {
      return joinRoom(roomCode);
    }
    if (mode === "watch") {
      return watchRoom(roomCode);
    }
    return createRoom();
  };

  const copyRoomCode = async (roomCode) => {
    await copyText(roomCode);
    setToast(createToast(TEXT.COPIED));
  };

  const requestLeave = () => {
    if (game.role === ROLES.SPECTATOR) {
      leaveGame();
      return;
    }
    setIsLeaveOpen(true);
  };

  const confirmLeave = () => {
    setIsLeaveOpen(false);
    leaveGame();
  };

  const goToJoinNextRoom = () => {
    joinNextRoom();
    setHomeMode("join");
  };

  const isGameScreen = game.phase === PHASES.PLAYING || game.phase === PHASES.ROUND_OVER;
  const isResultOpen = game.phase === PHASES.ROUND_OVER && game.resultVisible && !isLeaveOpen;

  return (
    <main id="app-container" className="app">
      {game.phase === PHASES.HOME && !isHistoryOpen && (
        <HomeScreen
          mode={homeMode}
          onModeChange={setHomeMode}
          onSubmit={handleHomeSubmit}
          onHowToPlay={() => setIsHowToOpen(true)}
          onHistory={() => setIsHistoryOpen(true)}
        />
      )}

      {game.phase === PHASES.HOME && isHistoryOpen && <HistoryScreen onBack={() => setIsHistoryOpen(false)} />}

      {game.phase === PHASES.LOBBY && (
        <LobbyScreen
          roomCode={game.roomCode}
          myMark={game.myMark}
          lobbyReady={game.lobbyReady}
          onCopy={copyRoomCode}
          onCancel={leaveGame}
        />
      )}

      {isGameScreen && (
        <GameScreen
          game={game}
          outcome={outcome}
          shakingIndex={shakingIndex}
          onCellClick={playCell}
          onShakeEnd={clearShake}
          onCopy={copyRoomCode}
          onLeave={requestLeave}
        />
      )}

      {isResultOpen && (
        <ResultModal
          game={game}
          outcome={outcome}
          onPlayAgain={playAgain}
          onJoinNext={goToJoinNextRoom}
          onLeave={requestLeave}
          onKeepWatching={dismissResult}
        />
      )}

      {isLeaveOpen && (
        <Modal
          badge="?"
          tone="warn"
          title={TEXT.CONFIRM_LEAVE_TITLE}
          message={TEXT.CONFIRM_LEAVE_MSG}
          onDismiss={() => setIsLeaveOpen(false)}
          buttons={[
            { label: TEXT.STAY, variant: "secondary", onClick: () => setIsLeaveOpen(false) },
            { label: TEXT.LEAVE, variant: "danger", onClick: confirmLeave },
          ]}
        />
      )}

      {isHowToOpen && (
        <Modal
          type="how-to"
          title={TEXT.HOW_TO_PLAY}
          onDismiss={() => setIsHowToOpen(false)}
          buttons={[{ label: TEXT.GOT_IT, onClick: () => setIsHowToOpen(false) }]}
        >
          <HowToPlay />
        </Modal>
      )}

      <Toast toast={toast} />
    </main>
  );
};

export default App;
