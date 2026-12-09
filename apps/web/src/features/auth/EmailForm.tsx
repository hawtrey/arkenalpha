import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage, FALLBACK_ERROR } from "./messages";
import { type AuthMode, MODES } from "./modes";

const FIELDS = {
  email: { label: "Correo", type: "email", empty: "Escribe tu correo." },
  password: { label: "Contraseña", type: "password", empty: "Escribe tu contraseña." },
} as const;

function autoComplete(field: keyof typeof FIELDS, mode: AuthMode) {
  if (field === "email") return "email";
  return mode === "sign-in" ? "current-password" : "new-password";
}

interface Props {
  mode: AuthMode;
  /** Se llama al terminar: con el aviso a mostrar, o sin él si no hay nada que decir. */
  onDone: (notice?: string) => void;
}

export function EmailForm({ mode, onDone }: Props) {
  const config = MODES[mode];
  const [error, setError] = useState("");
  const [missing, setMissing] = useState<readonly string[]>([]);
  const [busy, setBusy] = useState(false);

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
      else onDone(config.done);
    } catch {
      setError(FALLBACK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
      <Button type="submit" className="h-11 w-full text-[0.95rem]" disabled={busy}>
        {config.action}
      </Button>
    </form>
  );
}
