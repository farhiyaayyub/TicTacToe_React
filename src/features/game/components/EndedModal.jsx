import Modal from "../../../components/Modal.jsx";
import { TEXT } from "../../../constants/text.js";

// Shown when the opponent left (or, for a spectator, when the players left the room).
const EndedModal = ({ isSpectator, onBackHome }) => {
  return (
    <Modal
      badge="!"
      tone="warn"
      title={isSpectator ? TEXT.ENDED_SPECTATOR_TITLE : TEXT.ENDED_TITLE}
      message={isSpectator ? TEXT.ENDED_SPECTATOR_MSG : TEXT.ENDED_MSG}
      buttons={[{ label: TEXT.BACK_HOME, onClick: onBackHome }]}
    />
  );
};

export default EndedModal;
