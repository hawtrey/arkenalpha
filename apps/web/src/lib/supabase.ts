import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** `null` si no hay proyecto configurado: la web funciona igual, sin cuentas. */
export const supabase =
  url && key ? createClient<Database>(url, key, { auth: { flowType: "pkce" } }) : null;
