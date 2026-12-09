import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MarketGlobe } from "./MarketGlobe";

interface LogEntry {
  time: string;
  color: string;
  text: string;
}

const ENTRIES: readonly LogEntry[] = [
  {
    time: "14:00",
    color: "var(--color-b-cyan)",
    text: "La Reserva Federal deja los tipos sin cambios.",
  },
  {
    time: "14:02",
    color: "var(--color-b-amber)",
    text: "AMD cruza los 500 $, el nivel de tu alerta.",
  },
  {
    time: "14:03",
    color: "var(--color-b-purple)",
    text: "El agente revisa los resultados y reescribe la tesis de NVDA.",
  },
  {
    time: "14:05",
    color: "var(--color-b-red)",
    text: "Propone reducir un 20 % la posición. Espera tu aprobación.",
  },
];

type Decision = "pendiente" | "aprobada" | "rechazada";

function DecisionRow() {
  const [decision, setDecision] = useState<Decision>("pendiente");
  const closed = decision !== "pendiente";
  return (
    <li className="relative grid grid-cols-[3.5rem_1fr] gap-x-5 pb-2">
      <span className="pt-0.5 font-mono text-sm tabular-nums text-dim">14:06</span>
      <div className="min-h-9">
        {closed ? (
          <motion.p
            key={decision}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-ink"
          >
            {decision === "aprobada"
              ? "Aprobada. La orden está en camino."
              : "Rechazada. La tesis sigue abierta."}
          </motion.p>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setDecision("aprobada")}>
              Aprobar
            </Button>
            <Button size="sm" variant="outline" onClick={() => setDecision("rechazada")}>
              Rechazar
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

export function EventLog() {
  return (
    <section
      id="que-pasa"
      className="mx-auto grid max-w-6xl gap-12 px-6 pb-24 pt-14 lg:grid-cols-[5fr_7fr]"
    >
      <div className="max-w-md">
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Un ejemplo: mientras no miras
        </h2>
        <p className="mt-5 leading-relaxed text-dim">
          El agente sigue cada tesis, reacciona a lo que ocurre y te lo cuenta en orden. Nada se
          ejecuta sin que lo apruebes.
        </p>
        <MarketGlobe className="mt-10 w-full max-w-sm max-lg:mx-auto" />
      </div>
      <ol className="relative space-y-6 before:absolute before:bottom-3 before:left-[4.73rem] before:top-2 before:w-px before:bg-line">
        {ENTRIES.map((e) => (
          <li key={e.time} className="relative grid grid-cols-[3.5rem_1fr] gap-x-5">
            <span className="pt-0.5 font-mono text-sm tabular-nums text-dim">{e.time}</span>
            <div className="relative pl-6">
              <span
                className="absolute left-[-0.31rem] top-2 size-2.5 rounded-full"
                style={{ background: e.color }}
                aria-hidden="true"
              />
              <p className="text-ink">{e.text}</p>
            </div>
          </li>
        ))}
        <DecisionRow />
      </ol>
    </section>
  );
}
