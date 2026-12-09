import { execFileSync } from "node:child_process";

// Resumen del tablero de GitHub y de los PR abiertos. Lo lee Claude al empezar cada sesión.
const OWNER = "hawtrey";
const PROJECT = "3";
const ORDER = ["In Progress", "Todo"];

const gh = (args) => JSON.parse(execFileSync("gh", args, { encoding: "utf8" }));

function board() {
  const { items } = gh(["project", "item-list", PROJECT, "--owner", OWNER, "--format", "json"]);
  const done = items.filter((item) => item.status === "Done").length;
  const lines = ORDER.flatMap((status) => {
    const open = items.filter((item) => item.status === status);
    if (open.length === 0) return [];
    return [`${status}:`, ...open.map((item) => `  #${item.content.number} ${item.title}`)];
  });
  return [`Tablero (${done} de ${items.length} hechas):`, ...lines];
}

function pulls() {
  const open = gh(["pr", "list", "--state", "open", "--json", "number,title,isDraft"]);
  if (open.length === 0) return ["PR abiertos: ninguno"];
  return [
    "PR abiertos:",
    ...open.map((pr) => `  #${pr.number} ${pr.title}${pr.isDraft ? " (borrador)" : ""}`),
  ];
}

try {
  console.log([...board(), ...pulls()].join("\n"));
} catch {
  console.log("estado: no se pudo leer GitHub (¿gh sin sesión o sin conexión?).");
}
