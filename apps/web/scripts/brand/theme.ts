import { readFileSync } from "node:fs";

/** Colores de la web (src/app/index.css). */
export const COLOR = {
  night: "#05070d",
  line: "#141a2e",
  dim: "#7f89b8",
  ink: "#d5dcff",
  white: "#fff",
  blue: "#7aa2f7",
  purple: "#bb9af7",
  cyan: "#7dcfff",
  amber: "#e0af68",
  gain: "#9ece6a",
  loss: "#f7768e",
} as const;

const RADIUS = 20;
const LOGO_FILE = new URL("../../../../assets/brand/logo.svg", import.meta.url);

/** Fondo noche con borde fino, como las tarjetas de la web. */
export function frame(w: number, h: number) {
  return `<rect width="${w}" height="${h}" rx="${RADIUS}" fill="${COLOR.night}"/>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${RADIUS - 0.5}" fill="none" stroke="${COLOR.line}"/>`;
}

export function clip(w: number, h: number) {
  return `<clipPath id="clip"><rect width="${w}" height="${h}" rx="${RADIUS}"/></clipPath>`;
}

/** El logo en un círculo claro, con los trazos del color de fondo. */
export function logo(x: number, y: number, size: number) {
  return readFileSync(LOGO_FILE, "utf8")
    .trim()
    .replace(
      /<svg[^>]*>/,
      `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 500 500">`,
    )
    .replace(
      /<rect width="500" height="500" fill="#fff"\/>/,
      `<circle cx="250" cy="250" r="245" fill="${COLOR.ink}"/>`,
    )
    .replaceAll("#000", COLOR.night);
}
