import { REPO_URL } from "../src/lib/brand.ts";

// Datos que la web toma de fuera al compilar. Si la fuente no responde, quedan en null y la
// web usa su alternativa (aviso de «próximamente», gráfico de ejemplo).

const TIMEOUT_MS = 5000;
const RELEASE_API = `${REPO_URL.replace("https://github.com/", "https://api.github.com/repos/")}/releases/latest`;
/** Cierres diarios del S&P 500 publicados por la Reserva Federal de San Luis (FRED). */
const SP500_CSV = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=SP500";
const MIN_CLOSES = 20;

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  assets: { name: string; browser_download_url: string }[];
}

async function fetchOk(url: string, accept: string) {
  if (process.env.VITEST) return null;
  try {
    const response = await fetch(url, {
      headers: { accept },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok ? response : null;
  } catch {
    return null;
  }
}

/** Última release con instalador para Windows. */
export async function latestRelease() {
  const response = await fetchOk(RELEASE_API, "application/vnd.github+json");
  if (!response) return null;
  const release = (await response.json()) as GitHubRelease;
  const installer = release.assets.find((asset) => asset.name.endsWith(".exe"));
  if (!installer) return null;
  return {
    installer: installer.browser_download_url,
    page: release.html_url,
    version: release.tag_name,
  };
}

function yearAgo(today: Date) {
  const from = new Date(today);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  return from.toISOString().slice(0, 10);
}

/** Cierres del S&P 500 del último año; los festivos llegan vacíos y se descartan. */
export async function sp500LastYear(today = new Date()) {
  const response = await fetchOk(`${SP500_CSV}&cosd=${yearAgo(today)}`, "text/csv");
  if (!response) return null;
  const rows = (await response.text())
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split(","))
    .filter(([, close]) => close && Number.isFinite(Number(close)));
  const first = rows[0]?.[0];
  const last = rows.at(-1)?.[0];
  if (!first || !last || rows.length < MIN_CLOSES) return null;
  return { name: "S&P 500", closes: rows.map(([, close]) => Number(close)), from: first, to: last };
}
