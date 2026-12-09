import { execFileSync, execSync } from "node:child_process";

const BASE = "main";

const read = (command, args) => execFileSync(command, args, { encoding: "utf8" }).trim();
const run = (command, args) => execFileSync(command, args, { stdio: "inherit" });

function stop(message) {
  console.error(`ship: ${message}`);
  process.exit(1);
}

const branch = read("git", ["branch", "--show-current"]);
if (!branch || branch === BASE) stop(`ejecútalo desde una rama distinta de ${BASE}.`);
if (read("git", ["status", "--porcelain"])) stop("hay cambios sin commit.");

try {
  run("git", ["fetch", "--quiet", "origin", BASE]);
  if (read("git", ["rev-list", "--count", `HEAD..origin/${BASE}`]) !== "0") {
    stop(`la rama está por detrás de ${BASE}: ejecuta git merge origin/${BASE}.`);
  }

  execSync("pnpm check", { stdio: "inherit" });
  run("git", ["push", "--set-upstream", "origin", branch]);

  const open = read("gh", ["pr", "list", "--head", branch, "--state", "open", "--json", "number"]);
  if (JSON.parse(open).length === 0) run("gh", ["pr", "create", "--base", BASE, "--fill"]);

  run("gh", ["pr", "merge", branch, "--auto", "--squash", "--delete-branch"]);
  console.log(`ship: ${branch} se fusionará en ${BASE} cuando CI pase.`);
} catch (error) {
  stop(`ha fallado un paso y me detengo. ${error.message.split("\n")[0]}`);
}
