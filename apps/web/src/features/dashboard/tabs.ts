export const TABS = [
  { id: "resumen", label: "Resumen", path: "/panel", sample: true },
  { id: "mercado", label: "Mercado", path: "/panel/mercado", sample: true },
  { id: "economia", label: "Economía", path: "/panel/economia", sample: true },
  { id: "tesis", label: "Tesis", path: "/panel/tesis", sample: true },
  { id: "descargas", label: "Descargas", path: "/panel/descargas", sample: false },
  { id: "cuenta", label: "Cuenta", path: "/panel/cuenta", sample: false },
] as const;

export type Tab = (typeof TABS)[number];

export const tabAt = (path: string): Tab => TABS.find((t) => t.path === path) ?? TABS[0];
