import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmailForm } from "./EmailForm";
import { type AuthMode, MODES } from "./modes";
import { ProviderButtons } from "./ProviderButtons";

interface Props {
  mode: AuthMode;
  onMode: (mode: AuthMode) => void;
  onClose: () => void;
}

export function AuthDialog({ mode, onMode, onClose }: Props) {
  const [notice, setNotice] = useState("");

  function handleDone(done?: string) {
    if (done) setNotice(done);
    else onClose();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={MODES[mode].title}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="w-full max-w-sm rounded-xl border border-line bg-surface p-7"
      >
        <h2 className="text-2xl font-semibold tracking-tight text-white">{MODES[mode].title}</h2>
        {notice ? (
          <p className="mt-5 text-ink">{notice}</p>
        ) : (
          <div className="mt-6">
            <EmailForm mode={mode} onDone={handleDone} />
            {mode === "sign-in" && (
              <div className="mt-4">
                <ProviderButtons />
              </div>
            )}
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
