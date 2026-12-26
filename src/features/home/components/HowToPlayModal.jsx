import Modal from "../../../components/Modal.jsx";
import { TEXT } from "../../../constants/text.js";
import HowToPlay from "./HowToPlay.jsx";

const HowToPlayModal = ({ onClose }) => {
  return (
    <Modal type="how-to" title={TEXT.HOW_TO_PLAY} onDismiss={onClose} buttons={[{ label: TEXT.GOT_IT, onClick: onClose }]}>
      <HowToPlay />
    </Modal>
  );
};

export default HowToPlayModal;
