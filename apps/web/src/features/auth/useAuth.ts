import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { AuthMode } from "./modes";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<AuthMode | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === "PASSWORD_RECOVERY") setMode("new-password");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return {
    available: supabase !== null,
    email: session?.user.email ?? null,
    mode,
    open: setMode,
    close: () => setMode(null),
    signOut: () => supabase?.auth.signOut(),
  };
}
