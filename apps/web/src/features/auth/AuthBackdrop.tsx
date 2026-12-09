import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { drawScene, type Pointer } from "./backdrop-scene";

const SCROLL_PX_PER_SECOND = 22;
const POINTER_EASE = 0.08;
const START_SCROLL = 900;

export function AuthBackdrop({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    let frame = 0;
    let width = 0;
    let height = 0;
    const target: Pointer = { x: -1000, y: -1000 };
    const eased: Pointer = { x: -1000, y: -1000 };
    const start = performance.now();

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = width * ratio;
      element.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const move = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
    };
    const render = (now: number) => {
      eased.x += (target.x - eased.x) * POINTER_EASE;
      eased.y += (target.y - eased.y) * POINTER_EASE;
      const scroll = START_SCROLL + (reduced ? 0 : ((now - start) / 1000) * SCROLL_PX_PER_SECOND);
      drawScene(ctx, width, height, scroll, eased);
      if (!reduced) frame = requestAnimationFrame(render);
    };

    resize();
    frame = requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, [reduced]);

  return (
    <div aria-hidden="true" className={className}>
      <canvas ref={canvas} className="size-full" />
    </div>
  );
}
