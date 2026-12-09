import { writeFileSync } from "node:fs";
import { sp500LastYear } from "../../config/build-data.ts";
import { formatChange, SERIES_START } from "../../src/components/market/series.ts";
import { banner } from "./banner.ts";
import { steps } from "./steps.ts";

// Regenera las imágenes del README con el S&P 500 real del último año: `pnpm brand`.

const OUT = new URL("../../../../assets/brand/", import.meta.url);
const DAY = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const market = await sp500LastYear();
if (!market) {
  console.error("FRED no ha devuelto el S&P 500; el banner se queda como estaba.");
  process.exit(1);
}

const first = market.closes[0] ?? 1;
const values = market.closes.map((close) => (close / first) * SERIES_START);
const day = DAY.format(new Date(`${market.to}T00:00:00Z`));
const change = formatChange(values.at(-1) ?? SERIES_START);

writeFileSync(
  new URL("banner.svg", OUT),
  banner({
    values,
    caption: `${market.name}, último año, cierre del ${day}. Fuente: S&P Dow Jones Indices vía FRED.`,
    label: `${market.name} en el último año: ${change} hasta el cierre del ${day}`,
  }),
);
writeFileSync(new URL("como-funciona.svg", OUT), steps());
console.log(`Banner con el ${market.name} al cierre del ${day} (${change}).`);
