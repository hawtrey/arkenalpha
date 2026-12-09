import { Button, buttonVariants } from "@/components/ui/button";
import { DOWNLOAD_URL } from "@/lib/brand";
import { Section } from "./Section";

const AI_OPTIONS = [
  {
    name: "ChatGPT y Codex",
    detail: "Usa tu propio plan de ChatGPT.",
    color: "var(--color-b-green)",
  },
  {
    name: "Claude",
    detail: "Se conecta con Claude Code, que la app instala por ti.",
    color: "var(--color-b-purple)",
  },
  { name: "Créditos", detail: "Para quien no tiene cuenta de IA.", color: "var(--color-b-amber)" },
] as const;

export function Downloads() {
  return (
    <div className="max-w-3xl space-y-12">
      <Section
        title="ArkenAlpha para Windows"
        hint="La app guarda tus tesis, vigila el mercado mientras no estás y te pide permiso para cada orden."
      >
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ size: "lg" })}
          >
            Descargar para Windows
          </a>
          <p className="text-sm text-dim">
            Versión de prueba: las descargas se publican en GitHub.
          </p>
        </div>
      </Section>
      <Section
        title="Conecta tu IA"
        hint="La app usa la IA que ya tienes. Se activa cuando salga la app."
      >
        <ul className="divide-y divide-line border-y border-line">
          {AI_OPTIONS.map((o) => (
            <li key={o.name} className="flex flex-wrap items-center gap-4 py-5">
              <span
                className="h-6 w-1 rounded-full"
                style={{ background: o.color }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-white">{o.name}</h3>
                <p className="text-sm text-dim">{o.detail}</p>
              </div>
              <Button variant="outline" disabled>
                Próximamente
              </Button>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
