import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { loadSupabase, SESSION_KEY, supabaseConfigured } from "@/lib/supabase";

interface Account {
  email: string;
  provider: string;
}

/** Parámetros con los que vuelve Supabase de Google, GitHub o un enlace del correo. */
const CALLBACK = /[?&#](code|error|access_token|token_hash)=/;
const IDLE_TIMEOUT_MS = 2000;
const IDLE_FALLBACK_MS = 200;

const accountOf = (user: Session["user"] | undefined): Account | null =>
  user?.email
    ? { email: user.email, provider: String(user.app_metadata?.provider ?? "email") }
    : null;

/** La sesión que dejó Supabase en el navegador, leída sin descargar supabase-js. */
function storedAccount(): Account | null {
  try {
    const raw = SESSION_KEY ? localStorage.getItem(SESSION_KEY) : null;
    return raw ? accountOf((JSON.parse(raw) as Partial<Session>).user) : null;
  } catch {
    return null;
  }
}

function whenIdle(run: () => void) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, IDLE_FALLBACK_MS);
  return () => clearTimeout(id);
}

export function useAuth() {
  const [stored] = useState(storedAccount);
  const [session, setSession] = useState<Session | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [ready, setReady] = useState(!supabaseConfigured);

  useEffect(() => {
    if (!supabaseConfigured) return;
    let active = true;
    let unsubscribe = () => {};
    const connect = async () => {
      try {
        const { auth } = await loadSupabase();
        if (!active) return;
        const { data } = auth.onAuthStateChange((event, next) => {
          setSession(next);
          if (event === "PASSWORD_RECOVERY") setRecovering(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();
        const current = await auth.getSession();
        if (active) setSession(current.data.session);
      } catch {
        // Sin conexión o sin el trozo de supabase-js: la web sigue, como sin sesión.
      } finally {
        if (active) setReady(true);
      }
    };
    // Con sesión guardada o volviendo de un acceso hace falta ya; si no, tras pintar la portada.
    const urgent = stored !== null || CALLBACK.test(window.location.search + window.location.hash);
    let cancel = () => {};
    if (urgent) void connect();
    else cancel = whenIdle(() => void connect());
    return () => {
      active = false;
      cancel();
      unsubscribe();
    };
  }, [stored]);

  const account = ready ? accountOf(session?.user) : stored;
  return {
    available: supabaseConfigured,
    /** Supabase ya ha respondido; antes, la cuenta es la guardada en el navegador. */
    ready,
    email: account?.email ?? null,
    provider: account?.provider ?? "email",
    /** Llegó desde el enlace para cambiar la contraseña y aún no ha guardado la nueva. */
    recovering,
    endRecovery: () => setRecovering(false),
    signOut: async () => (await loadSupabase()).auth.signOut(),
  };
}
