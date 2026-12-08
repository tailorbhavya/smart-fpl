import { useEffect, useState } from "react";
import { checkBackendHealth } from "../services/api.js";

// Returns "checking", "connected" or "offline".
export default function useBackendStatus() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    checkBackendHealth().then((ok) => {
      if (!cancelled) setStatus(ok ? "connected" : "offline");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
