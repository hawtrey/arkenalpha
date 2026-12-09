import { MARKET, type Market } from "@/lib/market";
import { formatChange, marketSeries, SERIES_START } from "./series";

const SAMPLE_POINTS = 480;
const DAY = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export interface ChartData {
  /** Serie con base 100 en el primer valor. */
  values: number[];
  /** Descripción para lectores de pantalla. */
  label: string;
  /** Nota visible bajo el gráfico: de dónde salen los datos. */
  caption: string;
}

/** Datos reales: el primer cierre pasa a valer 100 para leer la variación en el eje. */
export function fromMarket(market: Market): ChartData {
  const first = market.closes[0] ?? 1;
  const values = market.closes.map((close) => (close / first) * SERIES_START);
  const change = formatChange(values.at(-1) ?? SERIES_START);
  const day = DAY.format(new Date(`${market.to}T00:00:00Z`));
  return {
    values,
    label: `Gráfico del ${market.name} en el último año: ${change} hasta el cierre del ${day}`,
    caption: `${market.name}, último año, cierre del ${day}. Fuente: S&P Dow Jones Indices vía FRED.`,
  };
}

const SAMPLE: ChartData = {
  values: marketSeries(SAMPLE_POINTS),
  label: "Gráfico de ejemplo de un índice que sube un 41,3 % con una corrección a mitad de camino",
  caption: "Índice de ejemplo, no son datos reales.",
};

/** Lo que muestran los gráficos de mercado: el S&P 500 real o, sin conexión al compilar, el ejemplo. */
export const MARKET_CHART: ChartData = MARKET ? fromMarket(MARKET) : SAMPLE;
