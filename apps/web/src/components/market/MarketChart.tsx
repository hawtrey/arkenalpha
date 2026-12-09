import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { createScene, drawFrame, type Scene, type Spot } from "./chart-scene";

const DRAW_MS = 2200;
const SCAN_EVERY_MS = 9000;
const SCAN_MS = 2800;
const PULSE_MS = 2200;
const SETTLE_MS = 450;
const POINTER_EASE = 0.14;

const easeOut = (t: number) => 1 - (1 - t) ** 4;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function scanAt(elapsed: number) {
  const phase = (elapsed - DRAW_MS) % SCAN_EVERY_MS;
  if (elapsed < DRAW_MS || phase > SCAN_MS) return null;
  return easeInOut(phase / SCAN_MS);
}

interface Props {
  /** Serie con base 100 en el primer valor. */
  values: readonly number[];
  /** Descripción del gráfico para lectores de pantalla. */
  label: string;
  className?: string;
}

/** Serie de un índice en variación desde el inicio; reacciona al puntero con una cruceta. */
export function MarketChart({ values, label, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    let scene: Scene | null = null;
    let frame = 0;
    let visible = true;
    const start = performance.now();
    const target: Spot = { x: 0, y: 0, on: false };
    const eased: Spot = { x: 0, y: 0, on: false };

    const paint = (now: number) => {
      if (!scene) return;
      const elapsed = now - start;
      const ease = reduced ? 1 : POINTER_EASE;
      eased.x += (target.x - eased.x) * ease;
      eased.y += (target.y - eased.y) * ease;
      eased.on = target.on;
      drawFrame(ctx, scene, {
        reveal: reduced ? 1 : easeOut(Math.min(1, elapsed / DRAW_MS)),
        scan: reduced ? null : scanAt(elapsed),
        pointer: eased,
        pulse: reduced ? 1 : (elapsed % PULSE_MS) / PULSE_MS,
        settle: reduced ? 1 : Math.min(1, Math.max(0, (elapsed - DRAW_MS) / SETTLE_MS)),
      });
    };
    const loop = (now: number) => {
      paint(now);
      if (visible && !reduced) frame = requestAnimationFrame(loop);
    };
    const request = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const { clientWidth: w, clientHeight: h } = element;
      element.width = Math.ceil(w * ratio);
      element.height = Math.ceil(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      scene = createScene(w, h, ratio, values);
      request();
    };
    const move = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      target.x = x;
      target.y = y;
      target.on = !!scene && x >= 0 && x <= scene.plot && y >= 0 && y <= box.height;
      if (reduced) request();
    };
    const leave = () => {
      target.on = false;
      if (reduced) request();
    };

    const sizes = new ResizeObserver(resize);
    const screen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) request();
    });
    sizes.observe(element);
    screen.observe(element);
    resize();
    document.fonts?.ready.then(request);
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      screen.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [reduced, values]);

  return <canvas ref={canvas} role="img" aria-label={label} className={cn("block", className)} />;
}
