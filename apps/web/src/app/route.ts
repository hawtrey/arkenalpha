import { startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export const ROUTES = {
  home: "/",
  signIn: "/entrar",
  signUp: "/registro",
  dashboard: "/panel",
  terms: "/terminos",
  privacy: "/privacidad",
} as const;

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  const scrollFor = useRef<string | null>(null);

  useEffect(() => {
    const sync = () => startTransition(() => setPath(window.location.pathname));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  // Una página nueva empieza arriba; atrás y adelante conservan la posición del navegador.
  useLayoutEffect(() => {
    if (scrollFor.current === path) window.scrollTo({ top: 0, behavior: "instant" });
    scrollFor.current = null;
  }, [path]);

  // El navegador busca el ancla (/#preguntas) antes de que React pinte la página: se repite aquí.
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  const navigate = useCallback((to: string, replace = false) => {
    window.history[replace ? "replaceState" : "pushState"](null, "", to);
    scrollFor.current = replace ? null : to;
    startTransition(() => setPath(to));
  }, []);

  return [path, navigate] as const;
}
