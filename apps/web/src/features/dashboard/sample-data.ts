/** Datos de ejemplo: se sustituyen por datos reales cuando haya fuentes conectadas. */

export interface Quote {
  name: string;
  price: number;
  change: number;
  series: readonly number[];
}

export interface WatchItem extends Quote {
  ticker: string;
  currency: "USD" | "EUR";
}

export interface Thesis {
  id: string;
  name: string;
  color: string;
  /** Mes (0-11) en que se abre la tesis. */
  opened: number;
  /** Mes en que se cierra; sin valor, sigue abierta. */
  closed?: number;
  /** Rentabilidad acumulada en %. */
  gain: number;
}

export interface MacroItem {
  name: string;
  value: string;
  note: string;
  series: readonly number[];
}

export interface Step {
  thesisId: string;
  text: string;
  when: string;
}

function walk(seed: number, length: number, drift: number): readonly number[] {
  let state = seed;
  let value = 100;
  return Array.from({ length }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    value += drift + ((state >>> 8) / 16777216 - 0.5) * 3;
    return value;
  });
}

export const INDICES: readonly Quote[] = [
  { name: "S&P 500", price: 6482.31, change: 0.42, series: walk(11, 30, 0.2) },
  { name: "Nasdaq 100", price: 23118.9, change: 0.77, series: walk(12, 30, 0.3) },
  { name: "IBEX 35", price: 14210.4, change: -0.18, series: walk(13, 30, 0.05) },
  { name: "DAX", price: 25190.75, change: 0.31, series: walk(14, 30, 0.12) },
  { name: "EUR/USD", price: 1.1642, change: -0.09, series: walk(15, 30, -0.04) },
  { name: "Oro", price: 4318.2, change: 1.06, series: walk(16, 30, 0.35) },
];

export const THESES: readonly Thesis[] = [
  { id: "chips", name: "Semiconductores", color: "#bb9af7", opened: 1, gain: 14.2 },
  { id: "oro", name: "Oro como refugio", color: "#e0af68", opened: 3, gain: 8.4 },
  { id: "banca", name: "Banca europea", color: "#7dcfff", opened: 2, closed: 7, gain: 5.6 },
  { id: "tipos", name: "Tipos a la baja", color: "#9ece6a", opened: 6, gain: 2 },
  { id: "energia", name: "Energía europea", color: "#f7768e", opened: 8, gain: -3.1 },
];

export const WATCHLIST: readonly WatchItem[] = [
  {
    ticker: "NVDA",
    name: "NVIDIA",
    price: 182.4,
    change: 1.9,
    currency: "USD",
    series: walk(21, 24, 0.5),
  },
  {
    ticker: "MSFT",
    name: "Microsoft",
    price: 512.15,
    change: 0.4,
    currency: "USD",
    series: walk(22, 24, 0.2),
  },
  {
    ticker: "ASML",
    name: "ASML",
    price: 861.3,
    change: -0.7,
    currency: "EUR",
    series: walk(23, 24, 0.1),
  },
  {
    ticker: "SAN",
    name: "Banco Santander",
    price: 8.92,
    change: 0.55,
    currency: "EUR",
    series: walk(24, 24, 0.25),
  },
  {
    ticker: "ITX",
    name: "Inditex",
    price: 51.7,
    change: -0.3,
    currency: "EUR",
    series: walk(25, 24, 0.05),
  },
  {
    ticker: "GLD",
    name: "SPDR Gold",
    price: 398.6,
    change: 1.0,
    currency: "USD",
    series: walk(26, 24, 0.4),
  },
];

export const MACRO: readonly MacroItem[] = [
  {
    name: "Inflación en España",
    value: "2,8 %",
    note: "interanual, noviembre",
    series: walk(31, 18, -0.1),
  },
  {
    name: "Tipo del BCE",
    value: "2,00 %",
    note: "facilidad de depósito",
    series: walk(32, 18, -0.15),
  },
  {
    name: "Euríbor a 12 meses",
    value: "2,21 %",
    note: "media de noviembre",
    series: walk(33, 18, -0.12),
  },
  {
    name: "Paro en España",
    value: "10,4 %",
    note: "EPA, tercer trimestre",
    series: walk(34, 18, -0.08),
  },
];

export const STEPS: readonly Step[] = [
  { thesisId: "chips", text: "Revisar el stop de NVIDIA antes de los resultados", when: "mañana" },
  {
    thesisId: "energia",
    text: "Decidir si cerrar la tesis: lleva tres meses en negativo",
    when: "esta semana",
  },
  { thesisId: "oro", text: "El oro ha tocado tu objetivo parcial", when: "hoy" },
  {
    thesisId: "tipos",
    text: "Reunión del BCE: confirmar la hipótesis de recortes",
    when: "jueves",
  },
];
