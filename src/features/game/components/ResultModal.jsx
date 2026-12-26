import { ROLES } from "../../../constants/game.js";
import { TEXT } from "../../../constants/text.js";
import { getResultText, getScoreboardPlayers } from "../gameView.js";
import Modal from "../../../components/Modal.jsx";
import Scoreboard from "../../../components/Scoreboard.jsx";

const ResultModal = ({ game, outcome, onPlayAgain, onJoinNext, onLeave, onKeepWatching }) => {
  const buttons =
    game.role === ROLES.SPECTATOR
      ? [
          { label: TEXT.KEEP_WATCHING, onClick: onKeepWatching },
          { label: TEXT.STOP_WATCHING, variant: "secondary", onClick: onLeave },
        ]
      : [
          { label: TEXT.PLAY_AGAIN, onClick: onPlayAgain },
          { label: TEXT.JOIN_NEW_ROOM, variant: "secondary", onClick: onJoinNext },
          { label: TEXT.LEAVE, variant: "secondary", onClick: onLeave },
        ];

  return (
    <Modal {...getResultText(game, outcome)} buttons={buttons}>
      <Scoreboard players={getScoreboardPlayers(game)} draws={game.score.draws} isCompact />
    </Modal>
  );
};

export default ResultModal;
