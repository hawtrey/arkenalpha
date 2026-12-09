import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const DIR = join(import.meta.dirname, "..", "supabase", "backups");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

mkdirSync(DIR, { recursive: true });

// Tres ficheros: roles, esquema y datos. Se restauran en ese orden (docs/supabase-operaciones.md).
const DUMPS = [
  ["roles", ["--role-only"]],
  ["esquema", []],
  ["datos", ["--data-only", "--use-copy"]],
];

for (const [name, flags] of DUMPS) {
  const file = join(DIR, `${stamp}-${name}.sql`);
  execFileSync("pnpm", ["supabase", "db", "dump", "--remote", ...flags, "--file", file], {
    stdio: "inherit",
    shell: true,
  });
  console.log(`backup: ${file}`);
}
