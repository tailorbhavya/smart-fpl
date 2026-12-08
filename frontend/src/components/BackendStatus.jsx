import useBackendStatus from "../hooks/useBackendStatus.js";

const LABELS = {
  checking: "Checking...",
  connected: "Connected",
  offline: "Offline",
};

export default function BackendStatus() {
  const status = useBackendStatus();
  return (
    <span className={`status status-${status}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      Backend: {LABELS[status]}
    </span>
  );
}
