import type { ReactNode } from "react";

interface Props {
  title: string;
  updated: string;
  children: ReactNode;
}

export function LegalPage({ title, updated, children }: Props) {
  return (
    <article className="mx-auto max-w-3xl px-6 pb-16 pt-6">
      <h1 className="text-4xl font-semibold tracking-tight text-white">{title}</h1>
      <p className="mt-2 text-sm text-dim">Última actualización: {updated}</p>
      <p
        role="note"
        className="mt-6 rounded-lg border border-b-amber/40 bg-b-amber/10 p-4 text-sm text-b-amber"
      >
        Borrador pendiente de revisión legal. Puede cambiar antes del lanzamiento público.
      </p>
      <div className="mt-8 space-y-8 leading-relaxed text-ink">{children}</div>
    </article>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="mt-3 space-y-3 text-dim">{children}</div>
    </section>
  );
}
