import { AnimatePresence, m } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { GitHubIcon } from "@/components/brand-icons";
import { BRAND, REPO_URL } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { DownloadButton } from "./DownloadButton";
import { useActiveSection, useScrolled } from "./header-hooks";

const LINKS = [
  { id: "como-funciona", label: "Cómo funciona" },
  { id: "conecta", label: "Conecta tu IA" },
  { id: "preguntas", label: "Preguntas" },
] as const;
const SECTION_IDS = LINKS.map((l) => l.id);
const MENU_ID = "menu-principal";
/** Ancho desde el que la navegación cabe en la barra (lg de Tailwind). */
const WIDE = "(min-width: 64rem)";
const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night";

interface NavLinksProps {
  active: string | null;
  onPick?: () => void;
  className: string;
}

function NavLinks({ active, onPick, className }: NavLinksProps) {
  return LINKS.map((l) => (
    <a
      key={l.id}
      href={`/#${l.id}`}
      aria-current={active === l.id ? "location" : undefined}
      onClick={onPick}
      className={cn(
        "rounded-full text-dim transition-colors hover:bg-white/[0.05] hover:text-white aria-[current=location]:bg-white/[0.07] aria-[current=location]:text-white",
        FOCUS_RING,
        className,
      )}
    >
      {l.label}
    </a>
  ));
}

function useMenu() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(WIDE);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onWide = () => {
      if (wide.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);
  return { open, setOpen, toggle };
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
    >
      <path
        strokeWidth="1.6"
        strokeLinecap="round"
        d={open ? "M5 5l10 10M15 5L5 15" : "M3.5 6.5h13M3.5 13.5h13"}
      />
    </svg>
  );
}

export function SiteHeader({ account }: { account: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const scrolled = useScrolled(sentinel);
  const active = useActiveSection(SECTION_IDS);
  const { open, setOpen, toggle } = useMenu();

  return (
    <>
      <div
        ref={sentinel}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2"
      />
      <a
        href="#contenido"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2.5 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:ring-2 focus:ring-ring/60"
      >
        Saltar al contenido
      </a>
      <header
        data-solid={scrolled || open}
        className="sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color] duration-300 data-[solid=true]:border-line data-[solid=true]:bg-night/80 data-[solid=true]:backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-6">
          <a
            href="/"
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg text-[1.05rem] font-semibold tracking-tight text-white",
              FOCUS_RING,
            )}
          >
            <img src="/favicon.svg" alt="" className="size-8" />
            {BRAND}
          </a>
          <nav
            aria-label="Principal"
            className="hidden flex-1 justify-center gap-1 text-sm lg:flex"
          >
            <NavLinks active={active} className="px-3.5 py-2" />
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Código en GitHub"
              title="Código en GitHub"
              className={cn(
                "hidden size-9 place-items-center rounded-full text-dim transition-colors hover:bg-white/[0.06] hover:text-white sm:grid",
                FOCUS_RING,
              )}
            >
              <GitHubIcon />
            </a>
            {account}
            <DownloadButton className="ml-1.5 h-9 px-4 text-sm max-md:hidden" />
            <button
              ref={toggle}
              type="button"
              aria-expanded={open}
              aria-controls={MENU_ID}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setOpen(!open)}
              className={cn(
                "-mr-2 grid size-11 place-items-center rounded-full text-dim transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden",
                FOCUS_RING,
              )}
            >
              <MenuIcon open={open} />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <m.div
              id={MENU_ID}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="border-t border-line px-6 pb-6 pt-3 lg:hidden"
            >
              <nav aria-label="Principal" className="flex flex-col text-base">
                <NavLinks active={active} onPick={() => setOpen(false)} className="px-3 py-3" />
              </nav>
              <DownloadButton size="lg" className="mt-4 w-full md:hidden" />
            </m.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
