import { Button } from "@/components/ui/button";

interface Option {
  name: string;
  detail: string;
  action: string;
  color: string;
}

const OPTIONS: readonly Option[] = [
  {
    name: "ChatGPT y Codex",
    detail: "Inicia sesión con tu cuenta y usa tu propio plan.",
    action: "Conectar ChatGPT",
    color: "var(--color-b-green)",
  },
  {
    name: "Claude",
    detail: "Se conecta a través de Claude Code, que la app instala por ti la primera vez.",
    action: "Conectar Claude",
    color: "var(--color-b-purple)",
  },
  {
    name: "Créditos",
    detail: "Si no tienes cuenta de IA, compra créditos y úsalos cuando quieras.",
    action: "Ver créditos",
    color: "var(--color-b-amber)",
  },
];

export function ConnectAI() {
  return (
    <section id="conecta" className="mx-auto max-w-6xl px-6 py-24">
      <h2 className="max-w-lg text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Usa la IA que ya tienes
      </h2>
      <p className="mt-4 text-sm text-dim">Próximamente.</p>
      <ul className="mt-12 divide-y divide-line border-y border-line">
        {OPTIONS.map((o) => (
          <li
            key={o.name}
            className="grid items-center gap-4 py-7 sm:grid-cols-[14rem_1fr_auto] sm:gap-10"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-6 w-1 rounded-full"
                style={{ background: o.color }}
                aria-hidden="true"
              />
              <h3 className="text-lg font-medium text-white">{o.name}</h3>
            </div>
            <p className="max-w-md leading-relaxed text-dim">{o.detail}</p>
            <Button variant="outline" disabled>
              {o.action}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
