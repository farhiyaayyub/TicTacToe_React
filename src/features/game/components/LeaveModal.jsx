import Modal from "../../../components/Modal.jsx";
import { TEXT } from "../../../constants/text.js";

const LeaveModal = ({ onStay, onLeave }) => {
  return (
    <Modal
      badge="?"
      tone="warn"
      title={TEXT.CONFIRM_LEAVE_TITLE}
      message={TEXT.CONFIRM_LEAVE_MSG}
      onDismiss={onStay}
      buttons={[
        { label: TEXT.STAY, variant: "secondary", onClick: onStay },
        { label: TEXT.LEAVE, variant: "danger", onClick: onLeave },
      ]}
    />
  );
};

export default LeaveModal;
