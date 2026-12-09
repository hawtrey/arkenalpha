import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { formatMoney, formatPercent, toneClass } from "./format";
import { Section } from "./Section";
import { Sparkline } from "./Sparkline";
import type { WatchItem } from "./sample-data";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});
const helper = createColumnHelper<typeof features, WatchItem>();
const columns = helper.columns([
  helper.accessor("ticker", { header: "Valor", sortFn: "alphanumeric" }),
  helper.accessor("price", { header: "Precio", enableSorting: false }),
  helper.accessor("change", { header: "Hoy", sortFn: "basic" }),
]);

const ARROW = { asc: "↑", desc: "↓" } as const;

export function Watchlist({ items }: { items: readonly WatchItem[] }) {
  const table = useTable({ features, columns, data: items as WatchItem[] });
  const numeric = (id: string) => (id === "ticker" ? "" : "text-right");
  return (
    <Section
      title="Tu lista de seguimiento"
      hint="Valores que vigilas, sin que haya una tesis abierta. Pulsa una columna para ordenar."
    >
      <table className="w-full text-left">
        <caption className="sr-only">
          Valores en seguimiento con su precio y variación del día
        </caption>
        <thead className="text-sm text-dim">
          <tr>
            {table.getHeaderGroups()[0]?.headers.map((header) => {
              const sorted = header.column.getIsSorted();
              return (
                <th
                  key={header.id}
                  scope="col"
                  aria-sort={
                    sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined
                  }
                  className={`pb-3 font-normal ${numeric(header.column.id)}`}
                >
                  {header.column.getCanSort() ? (
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className="rounded px-1 text-dim transition-colors hover:text-ink outline-none focus-visible:text-white focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {String(header.column.columnDef.header)} {sorted ? ARROW[sorted] : ""}
                    </button>
                  ) : (
                    String(header.column.columnDef.header)
                  )}
                </th>
              );
            })}
            <th scope="col" className="hidden pb-3 pl-8 font-normal sm:table-cell">
              Último mes
            </th>
          </tr>
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => {
            const item = row.original;
            return (
              <tr
                key={row.id}
                className="border-t border-line transition-colors hover:bg-surface/70"
              >
                <th scope="row" className="py-3 pr-4 font-normal">
                  <span className="font-medium text-white">{item.ticker}</span>
                  <span className="ml-3 text-dim">{item.name}</span>
                </th>
                <td className="py-3 text-right tabular-nums text-ink">
                  {formatMoney(item.price, item.currency)}
                </td>
                <td className={`py-3 text-right tabular-nums ${toneClass(item.change)}`}>
                  {formatPercent(item.change)}
                </td>
                <td className={`hidden py-3 pl-8 sm:table-cell ${toneClass(item.change)}`}>
                  <Sparkline values={item.series} width={96} height={24} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Section>
  );
}
