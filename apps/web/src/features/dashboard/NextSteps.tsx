import { Section } from "./Section";
import type { Step, Thesis } from "./sample-data";

interface Props {
  steps: readonly Step[];
  theses: readonly Thesis[];
}

export function NextSteps({ steps, theses }: Props) {
  const colorOf = (id: string) => theses.find((t) => t.id === id)?.color ?? "#7f89b8";
  return (
    <Section title="Siguiente paso" hint="Lo que cada tesis te pide, ordenado por urgencia.">
      <ul>
        {steps.map((s) => (
          <li
            key={s.text}
            className="flex items-baseline gap-3 border-t border-line py-3 first:border-t-0 first:pt-0"
          >
            <span
              className="mt-1.5 size-2 shrink-0 rounded-full"
              style={{ background: colorOf(s.thesisId) }}
            />
            <p className="flex-1 text-ink">{s.text}</p>
            <p className="shrink-0 text-sm text-dim">{s.when}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
