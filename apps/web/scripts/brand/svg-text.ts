import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import opentype, { type Font, type PathCommand } from "opentype.js";

// GitHub muestra los SVG sin fuentes web: el texto se dibuja como trazos con las fuentes de la web.

function load(url: string): Font {
  const bytes = readFileSync(fileURLToPath(url));
  return opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

export const FONTS = {
  semi: load(import.meta.resolve("@fontsource/onest/files/onest-latin-600-normal.woff")),
  regular: load(import.meta.resolve("@fontsource/onest/files/onest-latin-400-normal.woff")),
  mono: load(
    import.meta.resolve("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff"),
  ),
};

interface TextOptions {
  tracking?: number;
  anchor?: "start" | "end";
  opacity?: number;
}

const round = (value: number) => String(Math.round(value * 100) / 100);

// El serializador de opentype.js 2.0 escribe NaN en algunas coordenadas; se escribe aquí.
function pathData(commands: PathCommand[]) {
  return commands
    .map((c) => {
      if (c.type === "Z") return "Z";
      if (c.type === "Q") return `Q${round(c.x1)} ${round(c.y1)} ${round(c.x)} ${round(c.y)}`;
      if (c.type === "C") {
        return `C${round(c.x1)} ${round(c.y1)} ${round(c.x2)} ${round(c.y2)} ${round(c.x)} ${round(c.y)}`;
      }
      return `${c.type}${round(c.x)} ${round(c.y)}`;
    })
    .join("");
}

/** Avance de cada glifo de la línea, con interletraje y separación extra. */
function advances(font: Font, text: string, size: number, tracking: number) {
  const glyphs = font.stringToGlyphs(text.replaceAll("\u00a0", " "));
  const scale = size / font.unitsPerEm;
  return glyphs.map((glyph, i) => {
    const next = glyphs[i + 1];
    const kerning = next ? (font.getKerningValue(glyph, next) ?? 0) * scale + tracking : 0;
    return { glyph, width: glyph.advanceWidth * scale + kerning };
  });
}

function measure(font: Font, text: string, size: number, tracking = 0) {
  return advances(font, text, size, tracking).reduce((sum, { width }) => sum + width, 0);
}

/** Línea de texto como un único trazo SVG. */
export function text(
  font: Font,
  value: string,
  size: number,
  [x, y]: readonly [number, number],
  fill: string,
  { tracking = 0, anchor = "start", opacity }: TextOptions = {},
) {
  let cursor = anchor === "end" ? x - measure(font, value, size, tracking) : x;
  const d = advances(font, value, size, tracking)
    .map(({ glyph, width }) => {
      const path = pathData(glyph.getPath(cursor, y, size).commands);
      cursor += width;
      return path;
    })
    .join("");
  const alpha = opacity === undefined ? "" : ` opacity="${opacity}"`;
  return `<path fill="${fill}"${alpha} d="${d}"/>`;
}

/** Parte un texto en líneas que no pasan de `max` píxeles. */
export function wrap(font: Font, value: string, size: number, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of value.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(font, next, size) > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}
