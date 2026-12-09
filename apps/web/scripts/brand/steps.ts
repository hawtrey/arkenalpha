import { FONTS, text, wrap } from "./svg-text.ts";
import { COLOR, frame } from "./theme.ts";

/** Los pasos de «Cómo funciona» de la portada (src/features/landing/HowItWorks.tsx). */
const STEPS = [
  {
    title: "Apunta la tesis",
    body: "Escribe por qué compras, a qué precio entras y dónde pones el objetivo y el stop.",
    color: COLOR.blue,
  },
  {
    title: "Vigila por ti",
    body: "El agente sigue precios, noticias y resultados mientras no miras.",
    color: COLOR.purple,
  },
  {
    title: "Te avisa y propone",
    body: "Cuando algo cambia, te cuenta qué pasó y sugiere el siguiente paso.",
    color: COLOR.cyan,
  },
  { title: "Tú decides", body: "Ninguna orden sale sin tu aprobación.", color: COLOR.amber },
] as const;

const W = 1040;
const H = 290;
const PAD = 56;
const COL = (W - PAD * 2) / STEPS.length;
const BEAM_Y = 64;
const BODY_SIZE = 17;
const BODY_LEADING = 26;

function step({ title, body, color }: (typeof STEPS)[number], i: number) {
  const x = PAD + i * COL;
  const lines = wrap(FONTS.regular, body, BODY_SIZE, COL - 36);
  return `<circle cx="${x + 7}" cy="${BEAM_Y}" r="9" fill="${color}" opacity=".55" filter="url(#nodeGlow)"/>
<circle cx="${x + 7}" cy="${BEAM_Y}" r="6.5" fill="${COLOR.night}" stroke="${color}" stroke-width="2"/>
${text(FONTS.semi, title, 23, [x, BEAM_Y + 62], COLOR.white, { tracking: -0.3 })}
${lines.map((line, j) => text(FONTS.regular, line, BODY_SIZE, [x, BEAM_Y + 96 + j * BODY_LEADING], COLOR.dim)).join("\n")}`;
}

/** Los cuatro pasos sobre una línea con los colores de cada uno. */
export function steps() {
  const beam = `M${PAD + 7} ${BEAM_Y}H${W - PAD}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Del primer apunte a tu aprobación: apunta la tesis, vigila por ti, te avisa y propone, tú decides.">
<defs>
<linearGradient id="beam" x1="${PAD}" x2="${W - PAD}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${COLOR.blue}"/><stop offset=".33" stop-color="${COLOR.purple}"/><stop offset=".66" stop-color="${COLOR.cyan}"/><stop offset="1" stop-color="${COLOR.amber}"/></linearGradient>
<linearGradient id="beamFade" x1="${PAD}" x2="${W - PAD}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".85" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="beamMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#beamFade)"/></mask>
<filter id="nodeGlow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="beamGlow" x="-5%" y="-500%" width="110%" height="1100%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
${frame(W, H)}
<g mask="url(#beamMask)">
<path d="${beam}" stroke="url(#beam)" stroke-width="4" opacity=".35" filter="url(#beamGlow)"/>
<path d="${beam}" stroke="url(#beam)" stroke-width="1.5" opacity=".6"/>
</g>
${STEPS.map(step).join("\n")}
</svg>
`;
}
