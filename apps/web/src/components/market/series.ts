/** Serie de ejemplo de un índice: sube de 100 a 141,3 con una corrección a mitad de camino. */
const ANCHORS: readonly (readonly [number, number])[] = [
  [0, 100],
  [0.12, 104],
  [0.24, 109.5],
  [0.33, 106],
  [0.42, 97],
  [0.5, 103],
  [0.6, 113],
  [0.7, 119.5],
  [0.78, 116],
  [0.88, 128.5],
  [1, 141.3],
];
const SEED = 2024;
const NOISE = 1.3;
const REVERT = 0.86;
const SETTLE = 25;

/** Base de las series: 100 es el primer valor y cada punto más es un 1 % de variación. */
export const SERIES_START = 100;

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function trend(t: number) {
  const next = ANCHORS.findIndex(([at]) => at >= t);
  const [t1, v1] = ANCHORS[Math.max(1, next)] ?? [1, SERIES_START];
  const [t0, v0] = ANCHORS[Math.max(0, next - 1)] ?? [0, SERIES_START];
  const local = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
  const eased = local * local * (3 - 2 * local);
  return v0 + (v1 - v0) * eased;
}

/** Valores deterministas: la misma curva en cada visita. El último es exactamente 141,3. */
export function marketSeries(count: number): number[] {
  const random = mulberry32(SEED);
  let drift = 0;
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    drift = drift * REVERT + (random() - 0.5) * NOISE;
    return trend(t) + drift * Math.min(1, (1 - t) * SETTLE);
  });
}

const percent = (digits: number) =>
  new Intl.NumberFormat("es-ES", {
    style: "percent",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    signDisplay: "exceptZero",
  });
const PRECISE = percent(1);
const ROUND = percent(0);

/** Variación respecto al inicio, p. ej. «+41,3 %»; sin decimales para el eje. */
export function formatChange(value: number, precise = true) {
  return (precise ? PRECISE : ROUND).format(value / SERIES_START - 1);
}

/** Pasos posibles de la rejilla, en puntos de variación; se usa el primero que deja pocas líneas. */
const STEPS = [1, 2, 5, 10, 20, 50] as const;
const MAX_LINES = 5;

/** Niveles de la rejilla del eje entre el mínimo y el máximo de la serie. */
export function gridLevels(min: number, max: number) {
  const step = STEPS.find((s) => (max - min) / s <= MAX_LINES) ?? STEPS[STEPS.length - 1];
  const levels: number[] = [];
  for (let level = Math.ceil(min / step) * step; level <= max; level += step) levels.push(level);
  return levels;
}
