const ROW = 58;
const SEGMENT_ROWS = 18;
const COLORS = ["#7aa2f7", "#bb9af7", "#7dcfff", "#e0af68", "#9ece6a", "#f7768e"] as const;
const MESSAGES = [
  "feat: tesis/oro",
  "fix: stop-loss NVDA",
  "merge: tesis/energía",
  "chore: revisar BCE",
  "feat: alerta SPX 5.000",
  "refactor: pesos de cartera",
  "docs: por qué compré",
  "merge: tesis/semiconductores",
  "fix: cierre parcial",
  "feat: vigilar resultados",
] as const;
const GLOW_RADIUS = 260;

export interface Pointer {
  x: number;
  y: number;
}

function hash(a: number, b: number) {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

interface Frame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  scroll: number;
  pointer: Pointer;
}

const laneX = (f: Frame, lane: number) => ((lane + 0.5) / COLORS.length) * f.w;
const rowY = (f: Frame, row: number) => row * ROW - f.scroll;

function heat(f: Frame, x: number, y: number) {
  const d = Math.hypot(x - f.pointer.x, y - f.pointer.y);
  return Math.max(0, 1 - d / GLOW_RADIUS);
}

function neighbor(lane: number, k: number) {
  if (lane === 0) return 1;
  if (lane === COLORS.length - 1) return lane - 1;
  return hash(lane, k + 7) < 0.5 ? lane - 1 : lane + 1;
}

function drawSegment(f: Frame, lane: number, k: number) {
  const { ctx } = f;
  const start = k * SEGMENT_ROWS + Math.floor(hash(lane, k) * 7);
  const end = start + 4 + Math.floor(hash(lane, k + 99) * 7);
  const x = laneX(f, lane);
  const nx = laneX(f, neighbor(lane, k));
  const y0 = rowY(f, start);
  const y1 = rowY(f, end);
  const near = heat(f, x, (y0 + y1) / 2);
  ctx.beginPath();
  ctx.moveTo(nx, y0 - ROW * 1.6);
  ctx.bezierCurveTo(nx, y0 - ROW * 0.6, x, y0 - ROW, x, y0);
  ctx.lineTo(x, y1);
  ctx.bezierCurveTo(x, y1 + ROW * 0.6, nx, y1 + ROW * 0.4, nx, y1 + ROW * 1.6);
  ctx.strokeStyle = COLORS[lane] ?? "#fff";
  ctx.globalAlpha = 0.5 + near * 0.5;
  ctx.lineWidth = 1.8 + near * 1.4;
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (let row = start + 1; row < end; row++) drawCommit(f, lane, row, near);
}

function drawCommit(f: Frame, lane: number, row: number, near: number) {
  const roll = hash(lane * 131, row);
  if (roll > 0.55) return;
  const { ctx } = f;
  const x = laneX(f, lane);
  const y = rowY(f, row);
  const color = COLORS[lane] ?? "#fff";
  ctx.fillStyle = "#05070d";
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (roll > 0.22) return;
  const text = MESSAGES[Math.floor(hash(row, lane) * MESSAGES.length)] ?? "";
  ctx.globalAlpha = 0.45 + near * 0.55;
  ctx.fillStyle = "#d5dcff";
  ctx.font = "11px 'JetBrains Mono Variable', monospace";
  ctx.fillText(text, x + 12, y + 4);
  ctx.globalAlpha = 1;
}

function drawGlow(f: Frame) {
  const { ctx, pointer } = f;
  const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, GLOW_RADIUS);
  glow.addColorStop(0, "rgba(122, 162, 247, 0.14)");
  glow.addColorStop(1, "rgba(122, 162, 247, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, f.w, f.h);
}

/** Dibuja el grafo de ramas desplazado `scroll` píxeles hacia arriba. */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scroll: number,
  pointer: Pointer,
) {
  const frame = { ctx, w, h, scroll, pointer };
  ctx.clearRect(0, 0, w, h);
  drawGlow(frame);
  const first = Math.floor(scroll / ROW / SEGMENT_ROWS) - 1;
  const last = Math.ceil((scroll + h) / ROW / SEGMENT_ROWS) + 1;
  for (let k = first; k <= last; k++) {
    for (let lane = 0; lane < COLORS.length; lane++) drawSegment(frame, lane, k);
  }
}
