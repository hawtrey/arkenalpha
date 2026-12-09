export type Point = readonly [number, number];

export interface GraphNode {
  at: Point;
  label?: string;
  /** Posición del texto respecto al nodo. */
  dx?: number;
  dy?: number;
  anchor?: "start" | "middle" | "end";
  /** Nodo que sigue vivo: late hasta que el usuario actúe. */
  live?: boolean;
}

export interface Branch {
  name: string;
  color: string;
  points: readonly Point[];
  nodes: readonly GraphNode[];
  /** Segundos que tarda en empezar a dibujarse. */
  delay: number;
}

export const VIEWBOX = { width: 640, height: 520 } as const;

export const MAIN_POINTS: readonly Point[] = [
  [-20, 262],
  [110, 258],
  [220, 262],
  [360, 258],
  [480, 262],
  [660, 258],
];

export const MAIN_NODES: readonly GraphNode[] = [
  { at: [110, 258] },
  { at: [220, 262] },
  { at: [360, 258] },
  { at: [480, 262] },
];

export const BRANCHES: readonly Branch[] = [
  {
    name: "tesis/nvda",
    color: "var(--color-b-purple)",
    delay: 0.5,
    points: [
      [110, 258],
      [160, 196],
      [230, 166],
      [330, 162],
      [410, 186],
      [480, 262],
    ],
    nodes: [
      { at: [230, 166], label: "tesis de NVDA", dy: -16, anchor: "middle" },
      { at: [330, 162], label: "tesis revisada", dy: -16, anchor: "middle" },
    ],
  },
  {
    name: "alerta/amd",
    color: "var(--color-b-amber)",
    delay: 1.2,
    points: [
      [220, 262],
      [250, 312],
      [300, 340],
      [350, 346],
    ],
    nodes: [{ at: [350, 346], label: "AMD cruza 500 $", dy: 26, anchor: "middle" }],
  },
  {
    name: "macro/fomc",
    color: "var(--color-b-cyan)",
    delay: 1.9,
    points: [
      [360, 258],
      [410, 332],
      [470, 386],
      [560, 404],
      [660, 404],
    ],
    nodes: [{ at: [470, 386], label: "FOMC: tipos sin cambios", dx: -12, dy: 26, anchor: "end" }],
  },
  {
    name: "riesgo/reducir",
    color: "var(--color-b-red)",
    delay: 2.9,
    points: [
      [480, 262],
      [520, 214],
      [570, 192],
      [640, 192],
    ],
    nodes: [
      {
        at: [570, 192],
        label: "reducir 20 %: espera tu OK",
        dx: 24,
        dy: -18,
        anchor: "end",
        live: true,
      },
    ],
  },
];
