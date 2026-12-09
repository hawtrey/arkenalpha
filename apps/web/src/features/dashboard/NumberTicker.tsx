import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

interface Props {
  value: number;
  format: (value: number) => string;
}

/** Cuenta desde cero hasta `value` al aparecer; con movimiento reducido muestra la cifra final. */
export function NumberTicker({ value, format }: Props) {
  const node = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = node.current;
    if (!element || reduced) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (v) => {
        element.textContent = format(v);
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);

  return <span ref={node}>{format(value)}</span>;
}
