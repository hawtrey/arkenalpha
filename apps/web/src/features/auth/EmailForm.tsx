import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage, FALLBACK_ERROR } from "./messages";
import { type AuthMode, MODES } from "./modes";

const FIELDS = {
  email: { label: "Correo", type: "email", empty: "Escribe tu correo." },
  password: { label: "Contraseña", type: "password", empty: "Escribe tu contraseña." },
} as const;

type FieldName = keyof typeof FIELDS;

function autoComplete(field: FieldName, mode: AuthMode) {
  if (field === "email") return "email";
  return mode === "sign-in" ? "current-password" : "new-password";
}

interface FieldProps {
  id: string;
  name: FieldName;
  mode: AuthMode;
  autoFocus: boolean;
  invalid: boolean;
}

function Field({ id, name, mode, autoFocus, invalid }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-dim">
        {FIELDS[name].label}
      </label>
      <Input
        id={id}
        name={name}
        type={FIELDS[name].type}
        autoComplete={autoComplete(name, mode)}
        autoFocus={autoFocus}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        className="mt-1.5 h-11 text-ink"
      />
      {invalid && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-b-red">
          {FIELDS[name].empty}
        </p>
      )}
    </div>
  );
}

interface Props {
  mode: AuthMode;
  /** Se llama al terminar: con el aviso a mostrar, o sin él si no hay nada que decir. */
  onDone: (notice?: string) => void;
}

export function EmailForm({ mode, onDone }: Props) {
  const config = MODES[mode];
  const formId = useId();
  const [error, setError] = useState("");
  const [missing, setMissing] = useState<readonly FieldName[]>([]);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const empty = config.fields.filter((name) => !String(data.get(name) ?? "").trim());
    setMissing(empty);
    const [firstEmpty] = empty;
    if (firstEmpty) {
      document.getElementById(`${formId}-${firstEmpty}`)?.focus();
      return;
    }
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
        <Field
          key={name}
          id={`${formId}-${name}`}
          name={name}
          mode={mode}
          autoFocus={index === 0}
          invalid={missing.includes(name)}
        />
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
