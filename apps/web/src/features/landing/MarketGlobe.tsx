import createGlobe, { type Arc, type Marker } from "cobe";
import { useReducedMotion } from "motion/react";
import { type CSSProperties, type RefObject, useEffect, useRef } from "react";

type Rgb = [number, number, number];

interface Market {
  id: string;
  name: string;
  index: string;
  below?: boolean;
  at: [number, number];
  color: Rgb;
}

const TRUNK_MARKET: Market = {
  id: "nueva-york",
  name: "Nueva York",
  index: "S&P 500 · Nasdaq",
  at: [40.7, -74],
  color: [1, 1, 1],
};
const TRUNK = TRUNK_MARKET.at;
const MARKETS: readonly Market[] = [
  {
    id: "madrid",
    name: "Madrid",
    index: "IBEX 35",
    below: true,
    at: [40.4, -3.7],
    color: [0.73, 0.6, 0.97],
  },
  { id: "francfort", name: "Fráncfort", index: "DAX", at: [50.1, 8.7], color: [0.88, 0.69, 0.41] },
  {
    id: "sao-paulo",
    name: "São Paulo",
    index: "Bovespa",
    at: [-23.5, -46.6],
    color: [0.62, 0.81, 0.42],
  },
  { id: "tokio", name: "Tokio", index: "Nikkei 225", at: [35.7, 139.7], color: [0.97, 0.46, 0.56] },
];

const SPIN_BASE = -0.84;
const SPIN_SWING = 0.5;
const SPIN_SPEED = 0.18;
const ARC_SECONDS = 3.2;
const ARC_STAGGER = 0.22;
const DRAG_DAMPING = 220;

const MARKERS: Marker[] = [
  { id: TRUNK_MARKET.id, location: TRUNK, size: 0.07, color: TRUNK_MARKET.color },
  ...MARKETS.map((m) => ({ id: m.id, location: m.at, size: 0.05, color: m.color })),
];

const rgb = ([r, g, b]: Rgb) => `rgb(${r * 255} ${g * 255} ${b * 255})`;

function CityLabel({ market }: { market: Market }) {
  const style = {
    "--anchor": `--cobe-${market.id}`,
    "--visible": `var(--cobe-visible-${market.id}, 0)`,
  } as CSSProperties;
  return (
    <div
      data-below={market.below ? "" : undefined}
      className="globe-label max-sm:hidden whitespace-nowrap rounded-md border border-line bg-night/85 px-2.5 py-1.5 text-xs leading-tight backdrop-blur"
      style={style}
    >
      <p className="flex items-center gap-1.5 font-medium text-white">
        <span className="size-1.5 rounded-full" style={{ background: rgb(market.color) }} />
        {market.name}
      </p>
      <p className="mt-0.5 text-dim">{market.index}</p>
    </div>
  );
}

function arcsAt(seconds: number, still: boolean): Arc[] {
  return MARKETS.map((m, i) => {
    const cycle = ((seconds / ARC_SECONDS + i * ARC_STAGGER) % 1.5) / 1;
    return { from: TRUNK, to: m.at, color: m.color, progress: still ? 1 : Math.min(1, cycle) };
  });
}

function useOnScreen(target: RefObject<Element | null>) {
  const onScreen = useRef(true);
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry?.isIntersecting ?? true;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);
  return onScreen;
}

export function MarketGlobe({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const drag = useRef({ active: false, x: 0, offset: 0 });
  const onScreen = useOnScreen(canvas);
  const release = () => {
    drag.current = { ...drag.current, active: false };
  };

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const size = element.offsetWidth * 2;
    let globe: ReturnType<typeof createGlobe>;
    try {
      globe = createGlobe(element, {
        width: size,
        height: size,
        devicePixelRatio: 2,
        phi: SPIN_BASE,
        theta: 0.28,
        dark: 1,
        diffuse: 1.6,
        mapSamples: 16000,
        mapBrightness: 10,
        baseColor: [0.3, 0.4, 0.75],
        markerColor: [1, 1, 1],
        glowColor: [0.12, 0.17, 0.4],
        markers: MARKERS,
        arcs: arcsAt(0, true),
        arcColor: [0.73, 0.6, 0.97],
        arcWidth: 0.6,
        arcHeight: 0.28,
        scale: 1.2,
      });
    } catch {
      return;
    }
    element.style.opacity = "1";
    if (reduced) return () => globe.destroy();

    let frame = 0;
    const start = performance.now();
    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      if (!onScreen.current) return;
      const seconds = (now - start) / 1000;
      const sway = Math.sin(seconds * SPIN_SPEED) * SPIN_SWING;
      globe.update({ phi: SPIN_BASE + sway + drag.current.offset, arcs: arcsAt(seconds, false) });
    };
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      globe.destroy();
    };
  }, [reduced, onScreen]);

  return (
    <div className={`relative ${className ?? ""}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Globo con líneas que unen Nueva York con Madrid, Fráncfort, São Paulo y Tokio"
        className="aspect-square w-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-700 active:cursor-grabbing"
        onPointerDown={(e) => {
          drag.current = { ...drag.current, active: true, x: e.clientX };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current.active) return;
          const delta = e.clientX - drag.current.x;
          drag.current = {
            active: true,
            x: e.clientX,
            offset: drag.current.offset + delta / DRAG_DAMPING,
          };
        }}
        onPointerUp={release}
        onPointerCancel={release}
      />
      {[TRUNK_MARKET, ...MARKETS].map((m) => (
        <CityLabel key={m.id} market={m} />
      ))}
    </div>
  );
}
