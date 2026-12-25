import { useEffect, useRef } from "react";

function ConfirmModal({
  isOpen,
  habitName,
  onCancel,
  onConfirm
}) {
  const cancelButtonRef = useRef(null);
  const deleteButtonRef = useRef(null);
  const onCancelRef = useRef(onCancel);

  // Keep the latest cancel function
  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!isOpen) return;

    cancelButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();

        onCancelRef.current?.();
        return;
      }

      if (event.key === "Tab") {
        const firstButton = cancelButtonRef.current;
        const lastButton = deleteButtonRef.current;

        if (
          event.shiftKey &&
          document.activeElement === firstButton
        ) {
          event.preventDefault();
          lastButton?.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastButton
        ) {
          event.preventDefault();
          firstButton?.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div
        className="confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
      >
        <h2 id="confirm-title">🗑️ Delete Habit?</h2>

        <p id="confirm-description">
          Are you sure you want to delete
          <strong> {habitName}</strong>?
        </p>

        <p>This action cannot be undone.</p>

        <div className="modal-buttons">
          <button
            ref={cancelButtonRef}
            className="cancel-modal-btn"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            ref={deleteButtonRef}
            className="confirm-delete-btn"
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;