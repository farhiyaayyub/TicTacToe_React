import Modal from "../../../components/Modal.jsx";
import { TEXT } from "../../../constants/text.js";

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
