import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

type Client = SupabaseClient<Database>;

/** `false` si no hay proyecto configurado: la web funciona igual, sin cuentas. */
export const supabaseConfigured = Boolean(url && key);

/**
 * Dónde guarda Supabase la sesión. Es el mismo nombre que usa por defecto; se fija aquí para
 * poder leer la sesión sin descargar supabase-js.
 */
export const SESSION_KEY = url ? `sb-${new URL(url).hostname.split(".")[0]}-auth-token` : "";

let client: Promise<Client> | null = null;

/** Descarga supabase-js la primera vez que se pide, para que la portada pinte antes. */
export function loadSupabase(): Promise<Client> {
  if (!url || !key) return Promise.reject(new Error("Supabase no está configurado"));
  client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient<Database>(url, key, { auth: { flowType: "pkce", storageKey: SESSION_KEY } }),
  );
  return client;
}
