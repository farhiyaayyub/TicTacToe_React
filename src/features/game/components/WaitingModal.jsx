import Modal from "../../../components/Modal.jsx";
import { TEXT } from "../../../constants/text.js";

// Shown while waiting for the opponent after Play again or Restart.
const WaitingModal = ({ title, message, onLeave }) => {
  return (
    <Modal
      badge="…"
      title={title}
      message={message}
      isLoading
      buttons={[{ label: TEXT.LEAVE, variant: "secondary", onClick: onLeave }]}
    />
  );
};

export default WaitingModal;
