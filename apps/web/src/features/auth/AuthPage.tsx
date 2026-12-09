import { AnimatePresence, m } from "motion/react";
import { type MouseEvent, useState } from "react";
import { MARKET_CHART } from "@/components/market/chart-data";
import { MarketChart } from "@/components/market/MarketChart";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { EmailForm } from "./EmailForm";
import { MailIcon } from "./icons";
import { type AuthMode, MODES } from "./modes";
import { ProviderButtons } from "./ProviderButtons";

type Entry = "sign-in" | "sign-up" | "new-password";
type View = "options" | AuthMode;

const SUBTITLES: Record<View, string> = {
  options: "",
  "sign-in": "Tus tesis siguen donde las dejaste.",
  "sign-up": "Guarda tus tesis y vigílalas desde la app de escritorio.",
  "magic-link": "Te enviamos un enlace para entrar sin contraseña.",
  recover: "Te enviamos un enlace para elegir una contraseña nueva.",
  "new-password": "Será la que uses para entrar a partir de ahora.",
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const VIEW_MOTION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8, transition: { duration: 0.16, ease: EASE_OUT } },
  transition: { duration: 0.24, ease: EASE_OUT },
} as const;

export interface AuthLinks {
  home: string;
  signIn: string;
  signUp: string;
  terms: string;
  privacy: string;
}

interface Props {
  entry: Entry;
  links: AuthLinks;
  onNavigate: (to: string) => void;
  /** Se llama al guardar la contraseña nueva. */
  onPasswordSaved: () => void;
}

function MarketPane({ home }: { home: string }) {
  return (
    <div className="relative isolate flex h-60 flex-col overflow-hidden border-line max-lg:border-b lg:h-auto lg:min-h-dvh lg:flex-1">
      <a
        href={home}
        className="relative z-10 m-6 flex w-fit items-center gap-2.5 font-semibold text-white lg:m-10"
      >
        <img src="/favicon.svg" alt="" className="size-8" />
        {BRAND}
      </a>
      <div className="relative z-10 mx-10 mt-14 hidden max-w-lg lg:block">
        <p className="text-5xl font-semibold leading-[1.05] tracking-tight text-white">
          El mercado no duerme. Tus tesis tampoco.
        </p>
        <p className="mt-5 text-lg leading-relaxed text-dim">
          ArkenAlpha vigila cada posición mientras no estás y te avisa cuando toca decidir.
        </p>
      </div>
      <MarketChart
        values={MARKET_CHART.values}
        label={MARKET_CHART.label}
        className="absolute inset-x-0 bottom-0 -z-10 h-full w-full lg:h-[68%]"
      />
      <p className="absolute bottom-4 left-6 hidden rounded-md bg-night/80 px-2 py-1 text-xs text-dim backdrop-blur-sm lg:left-10 lg:block">
        {MARKET_CHART.caption}
      </p>
    </div>
  );
}

function LegalNote({ links }: { links: AuthLinks }) {
  return (
    <p className="mt-6 text-xs leading-relaxed text-dim">
      Al continuar aceptas los{" "}
      <a href={links.terms} className="underline underline-offset-4 hover:text-ink">
        Términos de uso
      </a>{" "}
      y la{" "}
      <a href={links.privacy} className="underline underline-offset-4 hover:text-ink">
        Política de privacidad
      </a>
      .
    </p>
  );
}

interface SwitchProps {
  entry: Entry;
  links: AuthLinks;
  onNavigate: (to: string) => void;
}

function SwitchLink({ entry, links, onNavigate }: SwitchProps) {
  const toSignUp = entry === "sign-in";
  const href = toSignUp ? links.signUp : links.signIn;
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate(href);
  };
  return (
    <p className="mt-8 text-sm text-dim">
      {toSignUp ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
      <a href={href} onClick={follow} className="font-medium text-b-blue hover:underline">
        {toSignUp ? "Crear cuenta" : "Entrar"}
      </a>
    </p>
  );
}

interface OptionsProps {
  entry: Entry;
  onView: (view: View) => void;
}

function Options({ entry, onView }: OptionsProps) {
  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        className="h-11 w-full gap-3 text-[0.95rem]"
        onClick={() => onView(entry)}
      >
        <MailIcon />
        Continuar con correo
      </Button>
      <ProviderButtons />
      {entry === "sign-in" && (
        <Button
          type="button"
          variant="link"
          className="h-11 w-full"
          onClick={() => onView("magic-link")}
        >
          Entrar con enlace
        </Button>
      )}
    </div>
  );
}

interface FormViewProps {
  view: AuthMode;
  entry: Entry;
  onView: (view: View) => void;
  onDone: (notice?: string) => void;
}

function FormView({ view, entry, onView, onDone }: FormViewProps) {
  return (
    <div>
      {view !== "new-password" && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mb-4 -ml-2"
          onClick={() => onView("options")}
        >
          ← Otras opciones
        </Button>
      )}
      <EmailForm mode={view} onDone={onDone} />
      {view === "sign-in" && entry === "sign-in" && (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="mt-3 px-0"
          onClick={() => onView("recover")}
        >
          He olvidado la contraseña
        </Button>
      )}
    </div>
  );
}

/** Página de acceso: gráfico de mercado a un lado y las formas de entrar al otro. */
export function AuthPage({ entry, links, onNavigate, onPasswordSaved }: Props) {
  const [view, setView] = useState<View>(entry === "new-password" ? entry : "options");
  const [notice, setNotice] = useState("");
  const title = MODES[view === "options" ? entry : view].title;

  function handleDone(done?: string) {
    if (done) setNotice(done);
    else if (view === "new-password") onPasswordSaved();
  }

  return (
    <div className="flex min-h-dvh flex-col bg-night lg:flex-row">
      <MarketPane home={links.home} />
      <main className="flex flex-1 items-center justify-center bg-surface px-6 py-12 lg:max-w-[30rem] lg:border-l lg:border-line lg:px-14">
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="w-full max-w-sm"
        >
          <h1 className="text-3xl font-semibold tracking-tight text-white">{title}</h1>
          <p className="mt-2 text-dim">{SUBTITLES[view === "options" ? entry : view]}</p>
          <div className="mt-8 min-h-56">
            {notice ? (
              <p role="status" className="rounded-lg border border-line bg-night/70 p-4 text-ink">
                {notice}
              </p>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={view} {...VIEW_MOTION}>
                  {view === "options" ? (
                    <Options entry={entry} onView={setView} />
                  ) : (
                    <FormView view={view} entry={entry} onView={setView} onDone={handleDone} />
                  )}
                </m.div>
              </AnimatePresence>
            )}
          </div>
          {entry !== "new-password" && (
            <>
              <SwitchLink entry={entry} links={links} onNavigate={onNavigate} />
              <LegalNote links={links} />
            </>
          )}
        </m.div>
      </main>
    </div>
  );
}
