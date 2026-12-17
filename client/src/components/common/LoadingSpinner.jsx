export function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
}
