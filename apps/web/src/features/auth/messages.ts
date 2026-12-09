const ERRORS: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo antes de entrar.",
  weak_password: "La contraseña necesita 10 caracteres o más, con letras y números.",
  over_email_send_rate_limit: "Demasiados correos seguidos. Espera unos minutos.",
};

export const FALLBACK_ERROR = "No se ha podido completar. Inténtalo de nuevo.";

export function errorMessage(code: string | undefined): string {
  return (code && ERRORS[code]) || FALLBACK_ERROR;
}
