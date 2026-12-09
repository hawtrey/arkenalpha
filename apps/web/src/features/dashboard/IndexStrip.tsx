import { formatNumber, formatPercent, toneClass } from "./format";
import { NumberTicker } from "./NumberTicker";
import { Sparkline } from "./Sparkline";
import type { Quote } from "./sample-data";

export function IndexStrip({ quotes }: { quotes: readonly Quote[] }) {
  return (
    <ul className="grid grid-cols-2 gap-y-6 sm:grid-cols-3 xl:grid-cols-6">
      {quotes.map((q) => (
        <li key={q.name} className="border-l border-line pl-4">
          <p className="text-sm text-dim">{q.name}</p>
          <p className="mt-1 text-xl font-medium tabular-nums text-white">
            <NumberTicker value={q.price} format={formatNumber} />
          </p>
          <div className={`mt-1 flex items-center justify-between pr-4 ${toneClass(q.change)}`}>
            <span className="text-sm tabular-nums">{formatPercent(q.change)}</span>
            <Sparkline values={q.series} width={56} height={20} />
          </div>
        </li>
      ))}
    </ul>
  );
}
