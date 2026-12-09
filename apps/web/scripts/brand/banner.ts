import { formatChange, gridLevels, SERIES_START } from "../../src/components/market/series.ts";
import { FONTS, text } from "./svg-text.ts";
import { COLOR, clip, frame, logo } from "./theme.ts";

export interface BannerChart {
  /** Serie con base 100 en el primer valor. */
  values: readonly number[];
  /** Nota bajo el gráfico: de dónde salen los datos. */
  caption: string;
  /** Descripción del gráfico para lectores de pantalla. */
  label: string;
}

/** Medidas de cada imagen; el titular y el gráfico se desplazan `dy` hacia abajo. */
export interface BannerLayout {
  w: number;
  h: number;
  x0: number;
  x1: number;
  dy: number;
}

/** Cabecera del README. */
const README_LAYOUT: BannerLayout = { w: 1280, h: 440, x0: 580, x1: 1150, dy: 0 };
/** Vista previa al compartir la web (Open Graph). */
export const SHARE_LAYOUT: BannerLayout = { w: 1200, h: 630, x0: 560, x1: 1070, dy: 95 };

const TOP = 92;
const BOTTOM = 352;
/** Distancia a la etiqueta del último valor por debajo de la cual se oculta el rótulo del eje. */
const TAG_CLEAR = 26;
const SUBTITLE = [
  "Apunta por qué compras cada posición.",
  "ArkenAlpha vigila el mercado y te propone",
  "el siguiente paso. Tú apruebas cada orden.",
];

const r1 = (value: number) => Math.round(value * 10) / 10;
const escapeXml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

interface Plot {
  points: (readonly [number, number])[];
  yOf: (value: number) => number;
  min: number;
  max: number;
}

function plot(values: readonly number[], { x0, x1, dy }: BannerLayout): Plot {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const yOf = (value: number) => BOTTOM + dy - ((value - min) / (max - min)) * (BOTTOM - TOP);
  const points = values.map(
    (value, i) => [x0 + (i / (values.length - 1)) * (x1 - x0), yOf(value)] as const,
  );
  return { points, yOf, min, max };
}

function defs({ points }: Plot, { w: W, h: H, x0: X0, x1: X1, dy }: BannerLayout) {
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");
  const area = `${line}L${X1} ${H}L${X0} ${H}Z`;
  const full = `maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"`;
  return `<defs>
${clip(W, H)}
<radialGradient id="glow" cx="${X1 - 120}" cy="${TOP + dy + 40}" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${COLOR.purple}" stop-opacity=".16"/><stop offset=".55" stop-color="${COLOR.blue}" stop-opacity=".05"/><stop offset="1" stop-color="${COLOR.blue}" stop-opacity="0"/></radialGradient>
<linearGradient id="hue" x1="${X0}" x2="${X1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${COLOR.cyan}"/><stop offset=".5" stop-color="${COLOR.blue}"/><stop offset="1" stop-color="${COLOR.purple}"/></linearGradient>
<linearGradient id="fadeY" y1="${TOP + dy}" y2="${H}" x1="0" x2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="fadeX" x1="${X0 - 40}" x2="${X0 + 220}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.35" fill="#fff"/></pattern>
<mask id="dotMask" ${full}><path d="${area}" fill="url(#dots)"/></mask>
<mask id="maskY" ${full}><rect width="${W}" height="${H}" fill="url(#fadeY)"/></mask>
<mask id="maskX" ${full}><rect width="${W}" height="${H}" fill="url(#fadeX)"/></mask>
<filter id="blur" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="tipGlow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>
<path id="line" d="${line}" fill="none"/>`;
}

function grid({ yOf, min, max, points }: Plot, { x0: X0, x1: X1 }: BannerLayout) {
  const tipY = points.at(-1)?.[1] ?? 0;
  return gridLevels(min, max)
    .map((level) => {
      const y = Math.round(yOf(level)) + 0.5;
      const rule = `<path d="M${X0} ${y}H${X1}" stroke="${COLOR.dim}" stroke-opacity=".16" stroke-dasharray="2 6"/>`;
      if (Math.abs(y - tipY) < TAG_CLEAR) return rule;
      return (
        rule +
        text(FONTS.mono, formatChange(level, false), 12, [X1 + 16, y + 4], COLOR.dim, {
          opacity: 0.85,
        })
      );
    })
    .join("\n");
}

function series({ h: H, x0: X0, x1: X1 }: BannerLayout) {
  return `<g mask="url(#maskX)">
<g mask="url(#maskY)"><rect x="${X0}" y="0" width="${X1 - X0}" height="${H}" fill="url(#hue)" mask="url(#dotMask)"/></g>
<use href="#line" stroke="url(#hue)" stroke-width="6" opacity=".45" filter="url(#blur)"/>
<use href="#line" stroke="url(#hue)" stroke-width="2" stroke-linejoin="round"/>
</g>`;
}

function tip({ points }: Plot, last: number, { w: W, x1: X1 }: BannerLayout) {
  const [x, y] = points.at(-1) ?? [X1, BOTTOM];
  const tone = last >= SERIES_START ? COLOR.gain : COLOR.loss;
  return `<path d="M${r1(x)} ${r1(y)}H${X1 + 8}" stroke="${tone}" stroke-opacity=".55" stroke-dasharray="3 4"/>
<circle cx="${r1(x)}" cy="${r1(y)}" r="13" fill="none" stroke="${tone}" stroke-opacity=".3"/>
<circle cx="${r1(x)}" cy="${r1(y)}" r="6" fill="${tone}" opacity=".7" filter="url(#tipGlow)"/>
<circle cx="${r1(x)}" cy="${r1(y)}" r="4" fill="${COLOR.white}"/>
<rect x="${X1 + 8}" y="${r1(y - 12)}" width="${W - X1 - 30}" height="24" rx="6" fill="${tone}"/>
${text(FONTS.mono, formatChange(last), 12.5, [X1 + 17, y + 4.5], COLOR.night)}`;
}

function headline(dy: number) {
  const title = { tracking: -1.6 };
  return `${logo(72, 58 + dy, 40)}
${text(FONTS.semi, "ArkenAlpha", 22, [124, 86 + dy], COLOR.white, { tracking: -0.3 })}
${text(FONTS.semi, "Invierte con tesis,", 60, [70, 196 + dy], COLOR.white, title)}
${text(FONTS.semi, "no con impulsos.", 60, [70, 264 + dy], COLOR.white, title)}
${SUBTITLE.map((line, i) => text(FONTS.regular, line, 19, [72, 322 + dy + i * 29], COLOR.dim)).join("\n")}`;
}

/** El titular de la web junto al gráfico de mercado. */
export function banner(chart: BannerChart, layout: BannerLayout = README_LAYOUT) {
  const { w: W, h: H } = layout;
  const p = plot(chart.values, layout);
  const last = chart.values.at(-1) ?? SERIES_START;
  const caption = text(FONTS.regular, chart.caption, 12.5, [W - 40, H - 24], COLOR.dim, {
    anchor: "end",
    opacity: 0.75,
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="ArkenAlpha. Invierte con tesis, no con impulsos. ${escapeXml(chart.label)}.">
${defs(p, layout)}
<g clip-path="url(#clip)">
${frame(W, H)}
<rect width="${W}" height="${H}" fill="url(#glow)"/>
${grid(p, layout)}
${series(layout)}
${tip(p, last, layout)}
${caption}
${headline(layout.dy)}
</g>
</svg>
`;
}
