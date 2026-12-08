// Base URL of the FastAPI backend. Override with VITE_API_URL in frontend/.env if needed.
const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

// Returns true if the backend answers /health with status "healthy", otherwise false.
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_URL}/health`);
    if (!response.ok) return false;
    const data = await response.json();
    return data.status === "healthy";
  } catch {
    return false; // backend is not running or unreachable
  }
}
