const BRANCHES = [
  { name: "Semiconductores", gain: "+14,2 %", color: "var(--color-b-purple)", active: true },
  { name: "Oro como refugio", gain: "+8,4 %", color: "var(--color-b-amber)" },
  { name: "Tipos a la baja", gain: "+2,0 %", color: "var(--color-b-green)" },
  { name: "Energía europea", gain: "−3,1 %", color: "var(--color-b-red)" },
] as const;

function Chart() {
  return (
    <svg
      viewBox="0 0 420 150"
      className="mr-auto max-h-44 w-full"
      role="img"
      aria-label="Precio con objetivo, entrada y stop"
    >
      <line
        x1="0"
        x2="420"
        y1="28"
        y2="28"
        stroke="#9ece6a"
        strokeDasharray="4 4"
        strokeOpacity="0.6"
      />
      <line
        x1="0"
        x2="420"
        y1="78"
        y2="78"
        stroke="#e0af68"
        strokeDasharray="4 4"
        strokeOpacity="0.6"
      />
      <line
        x1="0"
        x2="420"
        y1="124"
        y2="124"
        stroke="#f7768e"
        strokeDasharray="4 4"
        strokeOpacity="0.6"
      />
      <path
        d="M0 110 C40 100 60 118 95 98 S150 90 180 80 S230 84 260 66 S320 50 350 40 L420 30"
        fill="none"
        stroke="#bb9af7"
        strokeWidth="2.4"
      />
      <text x="6" y="22" fill="#9ece6a" fontSize="10">
        objetivo
      </text>
      <text x="6" y="72" fill="#e0af68" fontSize="10">
        entrada
      </text>
      <text x="6" y="118" fill="#f7768e" fontSize="10">
        stop
      </text>
    </svg>
  );
}

export function AppPreview() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-8">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-30px_rgb(122_162_247/0.25)]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <p className="ml-3 text-xs text-dim">ArkenAlpha · Semiconductores</p>
        </div>
        <div className="grid md:grid-cols-[14rem_1fr]">
          <ul className="space-y-1 border-b border-line p-3 md:border-b-0 md:border-r">
            {BRANCHES.map((b) => (
              <li
                key={b.name}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${"active" in b ? "bg-night text-white" : "text-dim"}`}
              >
                <span className="size-2 shrink-0 rounded-full" style={{ background: b.color }} />
                <span className="flex-1 truncate">{b.name}</span>
                <span className="tabular-nums">{b.gain}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-6 p-6">
            <Chart />
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-night/70 p-4">
              <div>
                <p className="text-white">Propone reducir un 20 % antes de los resultados</p>
                <p className="mt-1 text-sm text-dim">
                  Motivo: el precio está cerca del objetivo y la volatilidad sube.
                </p>
              </div>
              <div className="flex gap-2 text-sm">
                <span className="rounded-md bg-b-blue px-3 py-1.5 font-medium text-night">
                  Aprobar
                </span>
                <span className="rounded-md border border-line px-3 py-1.5 text-ink">Rechazar</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-dim">Boceto de la app, todavía en desarrollo.</p>
    </section>
  );
}
