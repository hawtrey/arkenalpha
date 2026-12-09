import { execSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const KEBAB_CASE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const SCOPE = "@arkenalpha";

const name = process.argv[2];
if (!name || !KEBAB_CASE.test(name)) {
  console.error("Uso: pnpm gen <nombre-en-kebab-case>");
  process.exit(1);
}

const root = join(import.meta.dirname, "..", "packages", name);
if (existsSync(root)) {
  console.error(`Ya existe packages/${name}`);
  process.exit(1);
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const files = {
  "package.json": json({
    name: `${SCOPE}/${name}`,
    private: true,
    license: "UNLICENSED",
    type: "module",
    exports: { ".": "./src/index.ts" },
    scripts: { typecheck: "tsc -p tsconfig.json" },
    devDependencies: { typescript: "~7.0.2" },
  }),
  "tsconfig.json": json({
    compilerOptions: {
      target: "es2023",
      lib: ["ES2023"],
      module: "esnext",
      moduleResolution: "bundler",
      strict: true,
      verbatimModuleSyntax: true,
      noEmit: true,
      skipLibCheck: true,
    },
    include: ["src"],
  }),
  "src/index.ts": `export const NAME = "${name}";\n`,
};

mkdirSync(join(root, "src"), { recursive: true });
for (const [file, content] of Object.entries(files)) {
  writeFileSync(join(root, file), content);
}
execSync(`pnpm biome format --write packages/${name}`, { stdio: "inherit" });
console.log(`Creado packages/${name}. Ejecuta: pnpm install`);
