import { BRAND } from "@/lib/brand";

interface Props {
  links: readonly { href: string; label: string }[];
}

export function SiteFooter({ links }: Props) {
  return (
    <footer className="mx-auto max-w-6xl border-t border-line px-6 py-10 text-sm text-dim">
      <img src="/logo.svg" alt="" className="mx-auto mb-6 size-32" />
      <nav aria-label="Legal" className="mb-4 flex justify-center gap-6">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="transition-colors hover:text-ink">
            {l.label}
          </a>
        ))}
      </nav>
      <p className="text-center">
        {BRAND} es una herramienta de análisis, no asesoramiento financiero. Versión de prueba.
      </p>
    </footer>
  );
}
