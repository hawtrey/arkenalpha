import { Section } from "./Section";
import { Sparkline } from "./Sparkline";
import type { MacroItem } from "./sample-data";

export function Economy({ items }: { items: readonly MacroItem[] }) {
  return (
    <Section
      title="Economía"
      hint="Lo que mueve a los mercados, con su tendencia de los últimos 18 meses."
    >
      <ul>
        {items.map((m) => (
          <li
            key={m.name}
            className="flex items-center justify-between gap-4 border-t border-line py-3 first:border-t-0 first:pt-0"
          >
            <div className="min-w-0">
              <p className="truncate text-ink">{m.name}</p>
              <p className="truncate text-sm text-dim">{m.note}</p>
            </div>
            <Sparkline values={m.series} className="shrink-0 text-b-cyan" width={72} height={24} />
            <p className="w-20 shrink-0 text-right text-lg font-medium tabular-nums text-white">
              {m.value}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
