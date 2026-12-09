import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuthBackdrop } from "./AuthBackdrop";
import { EmailForm } from "./EmailForm";
import { MailIcon } from "./icons";
import { ProviderButtons } from "./ProviderButtons";
import { TypedLine } from "./TypedLine";

interface Props {
  onSignIn: () => void;
  homeHref: string;
  termsHref: string;
  privacyHref: string;
}

type Step = "options" | "email";

const COMMITS: Record<Step, { id: string; label: string }> = {
  options: { id: "a1f3c9e", label: "elige cómo entrar" },
  email: { id: "b72d41f", label: "tu correo y una contraseña" },
};

const STEP_MOTION = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.28, ease: "easeOut" },
} as const;

export function SignUpPage({ onSignIn, homeHref, termsHref, privacyHref }: Props) {
  const [step, setStep] = useState<Step>("options");
  const [notice, setNotice] = useState("");
  const commit = COMMITS[step];

  return (
    <div className="relative min-h-dvh overflow-hidden bg-night">
      <AuthBackdrop className="absolute inset-0 size-full" />
      <a
        href={homeHref}
        className="absolute left-6 top-6 z-10 flex items-center gap-2.5 font-semibold text-white sm:left-10 sm:top-8"
      >
        <img src="/favicon.svg" alt="" className="size-8" />
        ArkenAlpha
      </a>

      <main className="relative z-10 grid min-h-dvh place-items-center px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative w-full max-w-md"
        >
          <span
            aria-hidden="true"
            className="absolute bottom-full left-8 h-[45vh] w-px bg-gradient-to-t from-b-blue to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute -top-1.5 left-[29px] z-10 size-3 rounded-full border-2 border-b-blue bg-night shadow-[0_0_14px_rgb(122_162_247/0.9)]"
          />
          <div className="rounded-xl border border-line bg-surface/85 p-8 shadow-2xl shadow-black/50 backdrop-blur-md">
            <TypedLine text="git checkout -b tu-cuenta" />
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              Crea tu cuenta
            </h1>
            <p className="mt-2 font-mono text-xs text-dim">
              <span className="text-b-amber">{commit.id}</span> · {commit.label}
            </p>
            <div className="mt-6 min-h-52">
              {notice ? (
                <p className="rounded-lg border border-line bg-night/70 p-4 text-ink">{notice}</p>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  {step === "options" ? (
                    <motion.div key="options" {...STEP_MOTION} className="space-y-2.5">
                      <Button
                        type="button"
                        className="h-11 w-full gap-3 text-[0.95rem]"
                        onClick={() => setStep("email")}
                      >
                        <MailIcon />
                        Continuar con correo
                      </Button>
                      <ProviderButtons />
                    </motion.div>
                  ) : (
                    <motion.div key="email" {...STEP_MOTION}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mb-4 -ml-2"
                        onClick={() => setStep("options")}
                      >
                        ← Otras opciones
                      </Button>
                      <EmailForm mode="sign-up" onDone={(done) => done && setNotice(done)} />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
            <p className="mt-6 text-sm text-dim">
              ¿Ya tienes cuenta?{" "}
              <Button variant="link" size="sm" className="px-0" onClick={onSignIn}>
                Entrar
              </Button>
            </p>
            <p className="mt-3 text-xs leading-relaxed text-dim">
              Al continuar aceptas los{" "}
              <a href={termsHref} className="underline underline-offset-4 hover:text-ink">
                Términos de uso
              </a>{" "}
              y la{" "}
              <a href={privacyHref} className="underline underline-offset-4 hover:text-ink">
                Política de privacidad
              </a>
              .
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
