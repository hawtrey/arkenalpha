import { loadSupabase } from "@/lib/supabase";

export type AuthMode = "sign-in" | "sign-up" | "magic-link" | "recover" | "new-password";

export type OAuthProvider = "google" | "github";

interface Credentials {
  email: string;
  password: string;
}

interface ModeConfig {
  title: string;
  action: string;
  fields: readonly (keyof Credentials)[];
  /** Texto que se muestra al terminar; sin él, la página sigue su curso. */
  done?: string;
  submit: (values: Credentials) => Promise<{ error: { code?: string } | null }>;
}

const client = async () => (await loadSupabase()).auth;

export const MODES: Record<AuthMode, ModeConfig> = {
  "sign-in": {
    title: "Entrar",
    action: "Iniciar sesión",
    fields: ["email", "password"],
    submit: async (values) => (await client()).signInWithPassword(values),
  },
  "sign-up": {
    title: "Crea tu cuenta",
    action: "Crear cuenta",
    fields: ["email", "password"],
    done: "Revisa tu correo para confirmar la cuenta.",
    submit: async (values) =>
      (await client()).signUp({ ...values, options: { emailRedirectTo: window.location.origin } }),
  },
  "magic-link": {
    title: "Enlace de acceso",
    action: "Enviar enlace",
    fields: ["email"],
    done: "Si puedes entrar con ese correo, recibirás un enlace.",
    submit: async ({ email }) =>
      (await client()).signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
      }),
  },
  recover: {
    title: "Recuperar contraseña",
    action: "Enviar enlace",
    fields: ["email"],
    done: "Si el correo tiene cuenta, recibirás un enlace.",
    submit: async ({ email }) =>
      (await client()).resetPasswordForEmail(email, { redirectTo: window.location.origin }),
  },
  "new-password": {
    title: "Nueva contraseña",
    action: "Guardar",
    fields: ["password"],
    submit: async ({ password }) => (await client()).updateUser({ password }),
  },
};

export async function signInWithProvider(provider: OAuthProvider) {
  return (await client()).signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin },
  });
}
