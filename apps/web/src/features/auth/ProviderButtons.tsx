import { type ReactNode, useState } from "react";
import { GitHubIcon } from "@/components/brand-icons";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "./icons";
import { errorMessage, FALLBACK_ERROR } from "./messages";
import { type OAuthProvider, signInWithProvider } from "./modes";

const PROVIDERS: readonly { id: OAuthProvider; label: string; icon: ReactNode }[] = [
  { id: "google", label: "Continuar con Google", icon: <GoogleIcon /> },
  { id: "github", label: "Continuar con GitHub", icon: <GitHubIcon /> },
];

export function ProviderButtons() {
  const [error, setError] = useState("");

  async function handleProvider(provider: OAuthProvider) {
    setError("");
    try {
      const { error: failure } = await signInWithProvider(provider);
      if (failure) setError(errorMessage(failure.code));
    } catch {
      setError(FALLBACK_ERROR);
    }
  }

  return (
    <div className="space-y-2.5">
      {PROVIDERS.map(({ id, label, icon }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          className="h-11 w-full gap-3 text-[0.95rem]"
          onClick={() => handleProvider(id)}
        >
          {icon}
          {label}
        </Button>
      ))}
      {error && (
        <p role="alert" className="text-sm text-b-red">
          {error}
        </p>
      )}
    </div>
  );
}
