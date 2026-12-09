import { defineConfig } from "@playwright/test";

const WEB = "http://localhost:5173";

export default defineConfig({
  testDir: "./e2e",
  // Los tests comparten la base local y su buzón de correo: uno detrás de otro.
  workers: 1,
  reporter: "list",
  use: { baseURL: WEB, channel: "chrome", trace: "retain-on-failure" },
  webServer: { command: "pnpm dev --port 5173 --strictPort", url: WEB, reuseExistingServer: true },
  outputDir: "./node_modules/.cache/playwright-results",
});
