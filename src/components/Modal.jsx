// Opens the <dialog> as a modal as soon as React puts it on the page.
function openDialog(dialog) {
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
}

const Modal = ({ badge = "", tone = "info", title, message = "", type = "", isLoading = false, buttons = [], onDismiss, children }) => {
  const handleCancel = (event) => {
    event.preventDefault();
    if (onDismiss) {
      onDismiss();
    }
  };

  return (
    <dialog ref={openDialog} className="modal" aria-labelledby="modal-title" data-modal-type={type} onCancel={handleCancel}>
      <div className={`modal-box tone-${tone}`}>
        {badge && (
          <div className="modal-badge" aria-hidden="true">
            {badge}
          </div>
        )}
        <h2 id="modal-title" className="modal-title">
          {title}
        </h2>
        {message && <p className="modal-message">{message}</p>}
        {isLoading && <div className="spinner" aria-hidden="true" />}
        {children && <div className="modal-content">{children}</div>}
        {buttons.length > 0 && (
          <div className="modal-actions">
            {buttons.map(({ label, variant = "primary", onClick }) => (
              <button key={label} type="button" className={`btn btn-${variant}`} onClick={onClick}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
};

export default Modal;
