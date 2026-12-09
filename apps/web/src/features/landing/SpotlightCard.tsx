import type { PointerEvent, ReactNode } from "react";

const SPOTLIGHT =
  "radial-gradient(340px circle at var(--x, 50%) var(--y, 50%), rgb(122 162 247 / 0.13), transparent 70%)";

function follow(event: PointerEvent<HTMLDivElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}

export function SpotlightCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      onPointerMove={follow}
      className={`group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-[#0e1325] to-surface shadow-[inset_0_1px_0_rgb(213_220_255/0.07)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: SPOTLIGHT }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
