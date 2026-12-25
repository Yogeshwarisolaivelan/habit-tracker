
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
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="confirm-modal flex w-full max-w-md flex-col gap-5 rounded-2xl p-5 shadow-2xl sm:p-7"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
      >
        <h2
          id="confirm-title"
          className="text-xl font-bold sm:text-2xl"
        >
          🗑️ Delete Habit?
        </h2>

        <p
          id="confirm-description"
          className="text-sm leading-relaxed sm:text-base"
        >
          Are you sure you want to delete
          <strong> {habitName}</strong>?
        </p>

        <p className="text-sm">
          This action cannot be undone.
        </p>

        <div className="modal-buttons flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            className="cancel-modal-btn rounded-lg px-5 py-2.5 font-semibold transition hover:scale-105"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            ref={deleteButtonRef}
            type="button"
            className="confirm-delete-btn rounded-lg px-5 py-2.5 font-semibold transition hover:scale-105"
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
