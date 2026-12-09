import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const TYPING_MS = 45;

export function TypedLine({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setCount((c) => Math.min(c + 1, text.length)), TYPING_MS);
    return () => clearInterval(id);
  }, [text, reduced]);

  const visible = reduced ? text : text.slice(0, count);
  return (
    <p className="font-mono text-xs text-b-green">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        $ {visible}
        <span className="animate-pulse">▍</span>
      </span>
    </p>
  );
}
