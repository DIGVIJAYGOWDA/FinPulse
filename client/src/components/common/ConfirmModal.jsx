import { Modal } from "./Modal";

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm action",
  message = "Are you sure you want to proceed? This action cannot be undone.",
  confirmLabel = "Delete",
  isSubmitting = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} eyebrow="Confirmation" title={title}>
      <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.55, marginBottom: 22 }}>
        {message}
      </p>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button type="button" className="secondary-btn" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="button" className="danger-btn" onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? "Deleting..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
