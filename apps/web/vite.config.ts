import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";
import { REPO_URL } from "./src/lib/brand.ts";

const RELEASE_API = `${REPO_URL.replace("https://github.com/", "https://api.github.com/repos/")}/releases/latest`;
const RELEASE_TIMEOUT_MS = 5000;

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  assets: { name: string; browser_download_url: string }[];
}

/** Última release con instalador para Windows, o null si no hay o GitHub no responde. */
async function latestRelease() {
  if (process.env.VITEST) return null;
  try {
    const response = await fetch(RELEASE_API, {
      headers: { accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(RELEASE_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const release = (await response.json()) as GitHubRelease;
    const installer = release.assets.find((asset) => asset.name.endsWith(".exe"));
    if (!installer) return null;
    return {
      installer: installer.browser_download_url,
      page: release.html_url,
      version: release.tag_name,
    };
  } catch {
    return null;
  }
}

export default defineConfig(async () => ({
  plugins: [react(), tailwindcss()],
  define: { __LATEST_RELEASE__: JSON.stringify(await latestRelease()) },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/app/test-setup.ts"],
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
}));
