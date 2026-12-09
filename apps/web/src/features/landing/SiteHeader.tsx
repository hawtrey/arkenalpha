import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#conecta", label: "Conecta tu IA" },
  { href: "/#preguntas", label: "Preguntas" },
] as const;

export function SiteHeader({ account }: { account: ReactNode }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <a
        href="/"
        className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
      >
        <img src="/favicon.svg" alt="" className="size-9" />
        {BRAND}
      </a>
      <nav className="flex items-center gap-7 text-sm text-dim">
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="hidden transition-colors hover:text-ink sm:inline"
          >
            {l.label}
          </a>
        ))}
        {account}
      </nav>
    </header>
  );
}
