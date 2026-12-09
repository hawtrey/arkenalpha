import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { formatPercent, toneClass } from "./format";
import { Section } from "./Section";
import type { Thesis } from "./sample-data";

const WIDTH = 1000;
const HEIGHT = 340;
const TRUNK = 190;
const X_START = 30;
const X_TODAY = 800;
const GAIN_SCALE = 7;
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const monthX = (month: number) => X_START + (month / 11) * (X_TODAY - X_START);
const levelY = (gain: number) => Math.min(HEIGHT - 50, Math.max(24, TRUNK - gain * GAIN_SCALE));

const SAMPLES = 48;
const smooth = (u: number) => u * u * (3 - 2 * u);

function branchPath(thesis: Thesis) {
  const fork = monthX(thesis.opened);
  const end = thesis.closed === undefined ? X_TODAY : monthX(thesis.closed);
  const reach = thesis.gain * GAIN_SCALE;
  const seed = thesis.opened * 1.7;
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const u = i / SAMPLES;
    const wobble = Math.sin(u * 11 + seed) * Math.abs(reach) * 0.22 * Math.sin(Math.PI * u);
    return `${(fork + (end - fork) * u).toFixed(1)} ${(TRUNK - reach * smooth(u) - wobble).toFixed(1)}`;
  });
  const line = `M ${points.join(" L ")}`;
  if (thesis.closed === undefined) return line;
  const y = levelY(thesis.gain);
  return `${line} C ${end + 50} ${y}, ${end + 30} ${TRUNK}, ${end + 90} ${TRUNK}`;
}

function Branch({ thesis, index, dim }: { thesis: Thesis; index: number; dim: boolean }) {
  const reduced = useReducedMotion();
  const y = levelY(thesis.gain);
  const delay = 0.35 + index * 0.18;
  const open = thesis.closed === undefined;
  return (
    <g style={{ opacity: dim ? 0.18 : 1, transition: "opacity 200ms" }}>
      <motion.path
        d={branchPath(thesis)}
        fill="none"
        stroke={thesis.color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, delay, ease: "easeOut" }}
        style={{ filter: `drop-shadow(0 0 5px ${thesis.color}88)` }}
      />
      <motion.text
        x={open ? X_TODAY + 16 : monthX(thesis.opened)}
        y={open ? y + 4 : TRUNK + 24}
        textAnchor="start"
        fill={thesis.color}
        fontSize={13}
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 1, duration: 0.4 }}
      >
        {open ? `${thesis.name}  ${formatPercent(thesis.gain)}` : `${thesis.name} · cerrada`}
      </motion.text>
    </g>
  );
}

export function ThesisTree({ theses }: { theses: readonly Thesis[] }) {
  const [active, setActive] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const legend = (
    <ul className="flex flex-wrap gap-x-1 gap-y-1 text-sm">
      {theses.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            onPointerEnter={() => setActive(t.id)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(t.id)}
            onBlur={() => setActive(null)}
            className="flex items-center gap-2 rounded-md px-2 py-1 text-ink outline-none transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="size-2 rounded-full" style={{ background: t.color }} />
            {t.name}
            <span className={`tabular-nums ${toneClass(t.gain)}`}>{formatPercent(t.gain)}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <Section
      title="Árbol de tesis"
      hint="Cada rama nace el día que abres una tesis. Por encima del tronco rinde más que tu cartera; por debajo, menos."
      aside={legend}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Evolución de tus tesis durante el año frente a tu cartera"
        className="w-full"
      >
        {MONTHS.map((name, month) => (
          <g key={name}>
            <line
              x1={monthX(month)}
              x2={monthX(month)}
              y1={20}
              y2={HEIGHT - 34}
              stroke="#141a2e"
              strokeWidth={1}
            />
            <text
              x={monthX(month)}
              y={HEIGHT - 12}
              textAnchor="middle"
              fill="#7f89b8"
              fontSize={11}
            >
              {name}
            </text>
          </g>
        ))}
        <line
          x1={X_TODAY}
          x2={X_TODAY}
          y1={12}
          y2={HEIGHT - 34}
          stroke="#7f89b8"
          strokeDasharray="3 4"
        />
        <text x={X_TODAY} y={10} textAnchor="middle" fill="#d5dcff" fontSize={11}>
          hoy
        </text>
        <motion.path
          d={`M ${X_START} ${TRUNK} L ${X_TODAY} ${TRUNK}`}
          stroke="#d5dcff"
          strokeOpacity={0.55}
          strokeWidth={2.4}
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
        <text x={X_START} y={TRUNK + 22} fill="#d5dcff" fillOpacity={0.7} fontSize={12}>
          Tu cartera
        </text>
        {theses.map((t, i) => (
          <Branch key={t.id} thesis={t} index={i} dim={active !== null && active !== t.id} />
        ))}
      </svg>
    </Section>
  );
}
