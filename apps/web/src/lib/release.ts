export interface Release {
  /** Enlace directo al instalador (.exe). */
  installer: string;
  /** Página de la release en GitHub. */
  page: string;
  version: string;
}

declare const __LATEST_RELEASE__: Release | null;

/** Última versión publicada de la app; se consulta a GitHub al compilar (vite.config.ts). */
export const LATEST_RELEASE: Release | null = __LATEST_RELEASE__;

/** Si el visitante usa Windows, el único sistema para el que hay instalador. */
export const ON_WINDOWS = typeof navigator !== "undefined" && /Windows/.test(navigator.userAgent);
