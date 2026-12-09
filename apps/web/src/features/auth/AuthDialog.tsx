import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage, FALLBACK_ERROR } from "./messages";
import { type AuthMode, MODES, type OAuthProvider, signInWithProvider } from "./modes";

const FIELDS = {
  email: { label: "Correo", type: "email", empty: "Escribe tu correo." },
  password: { label: "Contraseña", type: "password", empty: "Escribe tu contraseña." },
} as const;

function autoComplete(field: keyof typeof FIELDS, mode: AuthMode) {
  if (field === "email") return "email";
  return mode === "sign-in" ? "current-password" : "new-password";
}

const PROVIDERS: readonly { id: OAuthProvider; label: string }[] = [
  { id: "google", label: "Continuar con Google" },
  { id: "github", label: "Continuar con GitHub" },
];

const SOCIAL_MODES: readonly AuthMode[] = ["sign-in", "sign-up"];

interface Props {
  mode: AuthMode;
  onMode: (mode: AuthMode) => void;
  onClose: () => void;
}

export function AuthDialog({ mode, onMode, onClose }: Props) {
  const config = MODES[mode];
  const [error, setError] = useState("");
  const [missing, setMissing] = useState<readonly string[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleProvider(provider: OAuthProvider) {
    setError("");
    try {
      const { error: failure } = await signInWithProvider(provider);
      if (failure) setError(errorMessage(failure.code));
    } catch {
      setError(FALLBACK_ERROR);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const empty = config.fields.filter((name) => !String(data.get(name) ?? "").trim());
    setMissing(empty);
    if (empty.length > 0) return;
    setBusy(true);
    setError("");
    try {
      const values = {
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      };
      const { error: failure } = await config.submit(values);
      if (failure) setError(errorMessage(failure.code));
      else if (config.done) setNotice(config.done);
      else onClose();
    } catch {
      setError(FALLBACK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={config.title}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="w-full max-w-sm rounded-xl border border-line bg-surface p-7"
      >
        <h2 className="text-2xl font-semibold tracking-tight text-white">{config.title}</h2>
        {notice ? (
          <p className="mt-5 text-ink">{notice}</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {config.fields.map((name, index) => (
              <label key={name} htmlFor={`auth-${name}`} className="block text-sm text-dim">
                {FIELDS[name].label}
                <Input
                  id={`auth-${name}`}
                  name={name}
                  type={FIELDS[name].type}
                  autoComplete={autoComplete(name, mode)}
                  autoFocus={index === 0}
                  aria-invalid={missing.includes(name)}
                  className="mt-1.5 text-ink"
                />
                {missing.includes(name) && (
                  <span role="alert" className="mt-1.5 block text-b-red">
                    {FIELDS[name].empty}
                  </span>
                )}
              </label>
            ))}
            {error && (
              <p role="alert" className="text-sm text-b-red">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {config.action}
            </Button>
          </form>
        )}
        {!notice && SOCIAL_MODES.includes(mode) && (
          <div className="mt-4 space-y-2">
            {PROVIDERS.map(({ id, label }) => (
              <Button
                key={id}
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => handleProvider(id)}
              >
                {label}
              </Button>
            ))}
          </div>
        )}
        <div className="mt-5 flex justify-between text-sm">
          {mode === "sign-in" ? (
            <>
              <Button variant="link" size="sm" onClick={() => onMode("recover")}>
                He olvidado la contraseña
              </Button>
              <Button variant="link" size="sm" onClick={() => onMode("magic-link")}>
                Entrar con enlace
              </Button>
            </>
          ) : (
            <span />
          )}
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
}
