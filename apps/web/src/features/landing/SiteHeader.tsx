import { type ReactNode, useEffect, useState } from "react";
import { GitHubIcon, WindowsIcon } from "@/components/brand-icons";
import { buttonVariants } from "@/components/ui/button";
import { BRAND, DOWNLOAD_URL, REPO_URL } from "@/lib/brand";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#conecta", label: "Conecta tu IA" },
  { href: "/#preguntas", label: "Preguntas" },
] as const;

/** Píxeles de desplazamiento a partir de los que la cabecera toma fondo. */
const SCROLLED_AT = 8;

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SCROLLED_AT);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return scrolled;
}

export function SiteHeader({ account }: { account: ReactNode }) {
  const scrolled = useScrolled();
  return (
    <header
      data-scrolled={scrolled}
      className="sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color] duration-300 data-[scrolled=true]:border-line data-[scrolled=true]:bg-night/75 data-[scrolled=true]:backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-6">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-[1.05rem] font-semibold tracking-tight text-white"
        >
          <img src="/favicon.svg" alt="" className="size-8" />
          {BRAND}
        </a>
        <nav aria-label="Principal" className="hidden flex-1 justify-center gap-1 text-sm md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-2 text-dim transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={`${BRAND} en GitHub`}
            title="Código en GitHub"
            className="hidden size-9 place-items-center rounded-full text-dim transition-colors hover:bg-white/[0.06] hover:text-white sm:grid"
          >
            <GitHubIcon />
          </a>
          {account}
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants(), "ml-1.5 h-9 gap-2 px-4 text-sm max-sm:hidden")}
          >
            <WindowsIcon />
            Descargar para Windows
          </a>
        </div>
      </div>
    </header>
  );
}
