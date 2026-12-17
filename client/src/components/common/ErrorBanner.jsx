import { AlertCircle, X } from "lucide-react";

export function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="banner-error" role="alert">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <AlertCircle size={16} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="icon-btn-sm"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
