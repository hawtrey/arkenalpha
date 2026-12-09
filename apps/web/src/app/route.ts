import { useCallback, useEffect, useState } from "react";

export const ROUTES = {
  home: "/",
  signUp: "/registro",
  dashboard: "/panel",
  terms: "/terminos",
  privacy: "/privacidad",
} as const;

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const navigate = useCallback((to: string, replace = false) => {
    window.history[replace ? "replaceState" : "pushState"](null, "", to);
    setPath(to);
  }, []);

  return [path, navigate] as const;
}
