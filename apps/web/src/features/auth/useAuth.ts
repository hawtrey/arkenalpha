import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [ready, setReady] = useState(supabase === null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return {
    available: supabase !== null,
    ready,
    email: session?.user.email ?? null,
    provider: String(session?.user.app_metadata?.provider ?? "email"),
    /** Llegó desde el enlace para cambiar la contraseña y aún no ha guardado la nueva. */
    recovering,
    endRecovery: () => setRecovering(false),
    signOut: () => supabase?.auth.signOut(),
  };
}
