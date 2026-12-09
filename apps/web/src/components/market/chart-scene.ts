import { formatChange, marketSeries } from "./series";

const POINTS = 480;
const PITCH = 6;
const DEPTH = 0.62;
const TOP = 0.16;
const BOTTOM = 0.84;
const AXIS = 78;
const BAND = 240;
const SPOT = 170;
const TAU = Math.PI * 2;
const LEVELS = [100, 110, 120, 130, 140] as const;
const TINT = ["#7dcfff", "#7aa2f7", "#bb9af7"] as const;
const LIT = ["#d2f3ff", "#cddcff", "#e6d9ff"] as const;
const GAIN = "#9ece6a";
const NIGHT = "#05070d";
const INK = "#d5dcff";
const LINE = "#141a2e";
const GRID = "rgb(127 137 184 / 0.14)";
const AXIS_TEXT = "rgb(127 137 184 / 0.9)";
const FONT = "500 11px 'JetBrains Mono Variable', ui-monospace, monospace";

interface Point {
  x: number;
  y: number;
  value: number;
}

interface Layer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

export interface Scene {
  w: number;
  h: number;
  plot: number;
  points: Point[];
  min: number;
  max: number;
  base: Layer;
  lit: Layer;
  mask: Layer;
}

export interface Spot {
  x: number;
  y: number;
  on: boolean;
}

export interface Frame {
  /** Parte del gráfico ya dibujada, de 0 a 1. */
  reveal: number;
  /** Avance del barrido de luz, de 0 a 1, o null si no toca. */
  scan: number | null;
  pointer: Spot;
  /** Fase del pulso del último precio, de 0 a 1. */
  pulse: number;
}

function makeLayer(w: number, h: number, ratio: number): Layer | null {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * ratio);
  canvas.height = Math.ceil(h * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { canvas, ctx };
}

const yOf = (s: Pick<Scene, "h" | "min" | "max">, value: number) =>
  s.h * BOTTOM - ((value - s.min) / (s.max - s.min)) * s.h * (BOTTOM - TOP);

function pointAt(s: Scene, x: number): Point {
  const at = (Math.max(0, Math.min(x, s.plot)) / s.plot) * (s.points.length - 1);
  const i = Math.min(Math.floor(at), s.points.length - 2);
  const a = s.points[i] ?? { x: 0, y: 0, value: 0 };
  const b = s.points[i + 1] ?? a;
  const k = at - i;
  return { x, y: a.y + (b.y - a.y) * k, value: a.value + (b.value - a.value) * k };
}

function paintDots(s: Scene, { ctx }: Layer, grow: number) {
  ctx.fillStyle = "#fff";
  const depth = s.h * DEPTH;
  for (let x = PITCH / 2; x < s.plot; x += PITCH) {
    const top = pointAt(s, x).y;
    for (let y = Math.ceil(top / PITCH) * PITCH; y < s.h; y += PITCH) {
      const k = 1 - (y - top) / depth;
      if (k <= 0) break;
      ctx.globalAlpha = k * k;
      ctx.beginPath();
      ctx.arc(x, y, (0.5 + k * 0.95) * grow, 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function strokeLine(s: Scene, { ctx }: Layer) {
  ctx.beginPath();
  for (const p of s.points) ctx.lineTo(p.x, p.y);
  ctx.lineWidth = 1.8;
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgb(122 162 247 / 0.7)";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "#fff";
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function tint(s: Scene, { ctx }: Layer, colors: readonly string[]) {
  const gradient = ctx.createLinearGradient(0, 0, s.plot, 0);
  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, s.w, s.h);
  ctx.globalCompositeOperation = "source-over";
}

/** Prepara las capas fijas (puntos y línea) para un lienzo de w × h píxeles CSS. */
export function createScene(w: number, h: number, ratio: number): Scene | null {
  const base = makeLayer(w, h, ratio);
  const lit = makeLayer(w, h, ratio);
  const mask = makeLayer(w, h, ratio);
  if (!base || !lit || !mask || w <= AXIS) return null;
  const values = marketSeries(POINTS);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const plot = w - AXIS;
  const points = values.map((value, i) => ({
    x: (i / (POINTS - 1)) * plot,
    y: yOf({ h, min, max }, value),
    value,
  }));
  const scene = { w, h, plot, points, min, max, base, lit, mask };
  paintDots(scene, base, 1);
  strokeLine(scene, base);
  tint(scene, base, TINT);
  paintDots(scene, lit, 1.3);
  tint(scene, lit, LIT);
  return scene;
}

function drawGrid(ctx: CanvasRenderingContext2D, s: Scene) {
  ctx.font = FONT;
  ctx.setLineDash([2, 6]);
  ctx.lineWidth = 1;
  for (const level of LEVELS) {
    const y = Math.round(yOf(s, level)) + 0.5;
    ctx.strokeStyle = GRID;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s.plot, y);
    ctx.stroke();
    ctx.fillStyle = AXIS_TEXT;
    ctx.fillText(formatChange(level, false), s.plot + 14, y + 4);
  }
  ctx.setLineDash([]);
}

function drawHighlight(ctx: CanvasRenderingContext2D, s: Scene, frame: Frame) {
  const { pointer, scan } = frame;
  if (scan === null && !pointer.on) return;
  const m = s.mask.ctx;
  m.clearRect(0, 0, s.w, s.h);
  if (scan !== null) {
    const x = -BAND + (s.w + BAND * 2) * scan;
    const band = m.createLinearGradient(x - BAND / 2, 0, x + BAND / 2, 0);
    band.addColorStop(0, "rgb(255 255 255 / 0)");
    band.addColorStop(0.5, "rgb(255 255 255 / 0.9)");
    band.addColorStop(1, "rgb(255 255 255 / 0)");
    m.fillStyle = band;
    m.fillRect(0, 0, s.w, s.h);
  }
  if (pointer.on) {
    const spot = m.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, SPOT);
    spot.addColorStop(0, "rgb(255 255 255 / 0.95)");
    spot.addColorStop(1, "rgb(255 255 255 / 0)");
    m.fillStyle = spot;
    m.fillRect(0, 0, s.w, s.h);
  }
  m.globalCompositeOperation = "source-in";
  m.drawImage(s.lit.canvas, 0, 0, s.w, s.h);
  m.globalCompositeOperation = "source-over";
  ctx.drawImage(s.mask.canvas, 0, 0, s.w, s.h);
}

function drawTag(ctx: CanvasRenderingContext2D, s: Scene, y: number, text: string, live: boolean) {
  ctx.beginPath();
  ctx.roundRect(s.plot + 6, y - 11, AXIS - 10, 22, 5);
  ctx.fillStyle = live ? GAIN : LINE;
  ctx.fill();
  ctx.font = FONT;
  ctx.fillStyle = live ? NIGHT : INK;
  ctx.fillText(text, s.plot + 14, y + 4);
}

function drawTip(ctx: CanvasRenderingContext2D, s: Scene, tip: Point, pulse: number) {
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = "rgb(158 206 106 / 0.55)";
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(s.plot + 6, tip.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgb(158 206 106 / ${(1 - pulse) * 0.7})`;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 4 + pulse * 16, 0, TAU);
  ctx.stroke();
  ctx.shadowColor = GAIN;
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 3.5, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  drawTag(ctx, s, tip.y, formatChange(tip.value), true);
}

function drawCrosshair(ctx: CanvasRenderingContext2D, s: Scene, x: number) {
  const point = pointAt(s, x);
  ctx.setLineDash([2, 4]);
  ctx.strokeStyle = "rgb(213 220 255 / 0.35)";
  ctx.beginPath();
  ctx.moveTo(Math.round(x) + 0.5, 0);
  ctx.lineTo(Math.round(x) + 0.5, s.h);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 3, 0, TAU);
  ctx.fill();
  drawTag(ctx, s, point.y, formatChange(point.value), false);
}

/** Dibuja un fotograma: rejilla, la parte revelada del gráfico, luces y último precio. */
export function drawFrame(ctx: CanvasRenderingContext2D, s: Scene, frame: Frame) {
  const edge = frame.reveal * s.plot;
  ctx.clearRect(0, 0, s.w, s.h);
  drawGrid(ctx, s);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, edge, s.h);
  ctx.clip();
  ctx.drawImage(s.base.canvas, 0, 0, s.w, s.h);
  drawHighlight(ctx, s, frame);
  ctx.restore();
  if (edge <= 0) return;
  drawTip(ctx, s, pointAt(s, edge), frame.pulse);
  if (frame.pointer.on && frame.pointer.x < edge) drawCrosshair(ctx, s, frame.pointer.x);
}
