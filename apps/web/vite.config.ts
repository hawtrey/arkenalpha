import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";
import { latestRelease, sp500LastYear } from "./config/build-data.ts";

export default defineConfig(async () => {
  const [release, market] = await Promise.all([latestRelease(), sp500LastYear()]);
  return {
    plugins: [react(), tailwindcss()],
    define: {
      __LATEST_RELEASE__: JSON.stringify(release),
      __MARKET__: JSON.stringify(market),
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/app/test-setup.ts"],
      exclude: [...configDefaults.exclude, "e2e/**"],
    },
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  };
});
