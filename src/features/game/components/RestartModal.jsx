import Modal from "../../../components/Modal.jsx";
import { TEXT } from "../../../constants/text.js";

const RestartModal = ({ onCancel, onRestart }) => {
  return (
    <Modal
      badge="?"
      title={TEXT.CONFIRM_RESTART_TITLE}
      message={TEXT.CONFIRM_RESTART_MSG}
      onDismiss={onCancel}
      buttons={[
        { label: TEXT.CANCEL, variant: "secondary", onClick: onCancel },
        { label: TEXT.RESTART, onClick: onRestart },
      ]}
    />
  );
};

export default RestartModal;
