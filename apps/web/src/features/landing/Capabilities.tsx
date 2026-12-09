import { SpotlightCard } from "./SpotlightCard";

const LEVELS = [
  { label: "Entrada", value: "118,40 $", color: "text-b-amber" },
  { label: "Objetivo", value: "165,00 $", color: "text-b-green" },
  { label: "Stop", value: "102,00 $", color: "text-b-red" },
] as const;

function NoteVisual() {
  return (
    <div className="mt-6 rounded-lg border border-line bg-night/70 p-4 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-medium text-white">
          NVDA <span className="ml-1.5 font-normal text-dim">Nvidia</span>
        </p>
        <p className="tabular-nums text-b-green">+14,2 %</p>
      </div>
      <p className="mt-2 leading-relaxed text-ink">
        Compro por el ciclo de inversión en IA. Reviso los márgenes en cada resultado trimestral.
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3">
        {LEVELS.map((level) => (
          <div key={level.label}>
            <dt className="text-xs text-dim">{level.label}</dt>
            <dd className={`mt-0.5 tabular-nums ${level.color}`}>{level.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function WatchVisual() {
  return (
    <svg
      viewBox="0 0 240 80"
      className="mt-6 w-full"
      role="img"
      aria-label="Precio que cruza el nivel de una alerta"
    >
      <line
        x1="0"
        x2="240"
        y1="26"
        y2="26"
        stroke="#e0af68"
        strokeDasharray="4 4"
        strokeOpacity="0.7"
      />
      <path
        d="M0 64 C30 60 45 66 70 52 S110 48 130 38 S170 30 200 18 L240 12"
        fill="none"
        stroke="#7aa2f7"
        strokeWidth="2"
      />
      <circle cx="200" cy="18" r="4" fill="#e0af68" />
    </svg>
  );
}

function ProposeVisual() {
  return (
    <div className="mt-6 flex flex-wrap gap-2 text-sm">
      <span className="rounded-full border border-b-red/40 bg-b-red/10 px-3 py-1 text-b-red">
        Reducir un 20 %
      </span>
      <span className="rounded-full border border-line px-3 py-1 text-dim">Subir el stop</span>
      <span className="rounded-full border border-line px-3 py-1 text-dim">Cerrar la tesis</span>
    </div>
  );
}

function ApproveVisual() {
  return (
    <div className="mt-6 flex items-center justify-between rounded-lg border border-line bg-night/70 px-4 py-3 text-sm">
      <span className="text-ink">Aprobación manual</span>
      <span className="flex h-6 w-11 items-center justify-end rounded-full bg-b-green/80 px-0.5">
        <span className="size-5 rounded-full bg-night" />
      </span>
    </div>
  );
}

function Card({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <SpotlightCard className={className}>
      <div className="flex h-full flex-col justify-between p-7">
        <div>
          <h3 className="text-xl font-medium text-white">{title}</h3>
          <p className="mt-2 max-w-sm leading-relaxed text-dim">{text}</p>
        </div>
        {children}
      </div>
    </SpotlightCard>
  );
}

export function Capabilities() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Hecho para decidir con calma
      </h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <Card
          title="Recuerda"
          text="Guarda lo que piensas de cada posición y por qué la abriste."
          className="md:col-span-2"
        >
          <NoteVisual />
        </Card>
        <Card title="Vigila" text="Sigue el mercado y te avisa cuando se cruza tu nivel.">
          <WatchVisual />
        </Card>
        <Card title="Propone" text="Sugiere el siguiente paso con el motivo a la vista.">
          <ProposeVisual />
        </Card>
        <Card
          title="No decide"
          text="Tú apruebas cada orden. Sin tu visto bueno, no se envía nada."
          className="md:col-span-2"
        >
          <ApproveVisual />
        </Card>
      </div>
    </section>
  );
}
