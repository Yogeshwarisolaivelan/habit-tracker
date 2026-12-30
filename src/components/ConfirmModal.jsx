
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
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 p-4"
      role="presentation"
    >
      <div
        className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 text-[var(--text-color)] shadow-2xl sm:p-7"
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

        <p className="text-sm text-[var(--text-color)] opacity-75">
          This action cannot be undone.
        </p>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            className="rounded-lg border border-[var(--border-color)] px-5 py-2.5 font-semibold transition hover:scale-105 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            ref={deleteButtonRef}
            type="button"
            className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white transition hover:scale-105 hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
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
