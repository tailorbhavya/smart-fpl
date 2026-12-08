import { useEffect, useState } from "react";

// Returns the current URL path (for example "/" or "/signin") and re-renders
// when it changes, either from a <Link> click or the browser back/forward buttons.
export default function usePath() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", updatePath);
    return () => window.removeEventListener("popstate", updatePath);
  }, []);

  return path;
}
