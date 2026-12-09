import { motion, useReducedMotion } from "motion/react";
import {
  BRANCHES,
  type GraphNode,
  MAIN_NODES,
  MAIN_POINTS,
  type Point,
  VIEWBOX,
} from "./graph-data";

const DRAW_SECONDS = 1.1;
const MAIN_COLOR = "var(--color-dim)";

/** Curva suave que pasa por todos los puntos (Catmull-Rom convertida a Bézier). */
function smoothPath(points: readonly Point[]): string {
  const [first, ...rest] = points;
  let d = `M ${first[0]} ${first[1]}`;
  rest.forEach((p2, i) => {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  });
  return d;
}

interface NodeDotProps {
  node: GraphNode;
  color: string;
  delay: number;
  still: boolean;
}

function NodeDot({ node, color, delay, still }: NodeDotProps) {
  const [x, y] = node.at;
  const appear = still ? { opacity: 1, scale: 1 } : { opacity: [0, 1], scale: [0.2, 1] };
  return (
    <g>
      {node.live && !still && (
        <motion.circle
          cx={x}
          cy={y}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          animate={{ r: [7, 18], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY, delay: delay + 0.4 }}
        />
      )}
      <motion.circle
        cx={x}
        cy={y}
        r={6}
        fill={node.live ? "var(--color-night)" : color}
        stroke={color}
        strokeWidth={2}
        initial={still ? false : { opacity: 0, scale: 0.2 }}
        animate={appear}
        transition={{ delay, duration: 0.35 }}
        style={{ transformOrigin: `${x}px ${y}px` }}
      />
      {node.label && (
        <motion.text
          x={x + (node.dx ?? 0)}
          y={y + (node.dy ?? 0)}
          textAnchor={node.anchor ?? "start"}
          fill="var(--color-ink)"
          className="max-sm:hidden"
          style={{ fontFamily: "var(--font-mono)", fontSize: 11.5 }}
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.15, duration: 0.4 }}
        >
          {node.label}
        </motion.text>
      )}
    </g>
  );
}

export function BranchGraph() {
  const still = useReducedMotion() ?? false;
  const draw = (delay: number) =>
    still
      ? { initial: false as const }
      : {
          initial: { pathLength: 0 },
          animate: { pathLength: 1 },
          transition: { delay, duration: DRAW_SECONDS, ease: "easeInOut" as const },
        };

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
      className="h-auto w-full"
      role="img"
      aria-label="Gráfico de ramas: cada tesis de inversión es una rama que sale de la principal, genera eventos y termina en una decisión."
    >
      <motion.path
        d={smoothPath(MAIN_POINTS)}
        fill="none"
        stroke={MAIN_COLOR}
        strokeWidth={2.5}
        strokeLinecap="round"
        {...draw(0)}
      />
      {MAIN_NODES.map((n) => (
        <NodeDot key={n.at.join()} node={n} color={MAIN_COLOR} delay={0.3} still={still} />
      ))}
      {BRANCHES.map((b) => (
        <g key={b.name}>
          <motion.path
            d={smoothPath(b.points)}
            fill="none"
            stroke={b.color}
            strokeWidth={2.5}
            strokeLinecap="round"
            {...draw(b.delay)}
          />
          {b.nodes.map((n, i) => (
            <NodeDot
              key={n.at.join()}
              node={n}
              color={b.color}
              delay={b.delay + DRAW_SECONDS * ((i + 1) / b.nodes.length) * 0.9}
              still={still}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
