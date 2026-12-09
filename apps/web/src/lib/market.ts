export interface Market {
  name: string;
  /** Cierres diarios, del más antiguo al más reciente. */
  closes: number[];
  /** Fechas del primer y del último cierre (AAAA-MM-DD). */
  from: string;
  to: string;
}

declare const __MARKET__: Market | null;

/** Último año del S&P 500; se descarga al compilar (config/build-data.ts) o es null si falla. */
export const MARKET: Market | null = __MARKET__;
