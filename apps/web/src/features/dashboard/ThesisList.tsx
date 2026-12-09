import { formatPercent, toneClass } from "./format";
import { Section } from "./Section";
import type { Thesis } from "./sample-data";

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function ThesisList({ theses }: { theses: readonly Thesis[] }) {
  return (
    <Section title="Tus tesis" hint="Abiertas y cerradas este año, con lo que han rendido.">
      <table className="w-full text-left">
        <caption className="sr-only">Tesis con su estado y rentabilidad</caption>
        <thead className="text-sm text-dim">
          <tr>
            <th scope="col" className="pb-3 font-normal">
              Tesis
            </th>
            <th scope="col" className="pb-3 font-normal">
              Estado
            </th>
            <th scope="col" className="pb-3 text-right font-normal">
              Rentabilidad
            </th>
          </tr>
        </thead>
        <tbody>
          {theses.map((t) => (
            <tr key={t.id} className="border-t border-line transition-colors hover:bg-surface/70">
              <th scope="row" className="py-3 pr-4 font-normal text-white">
                <span
                  className="mr-3 inline-block size-2 rounded-full"
                  style={{ background: t.color }}
                />
                {t.name}
              </th>
              <td className="py-3 text-dim">
                {t.closed === undefined
                  ? `Abierta desde ${MONTHS[t.opened]}`
                  : `Cerrada en ${MONTHS[t.closed]}`}
              </td>
              <td className={`py-3 text-right tabular-nums ${toneClass(t.gain)}`}>
                {formatPercent(t.gain)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
