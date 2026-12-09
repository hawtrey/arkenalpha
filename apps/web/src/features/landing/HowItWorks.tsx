const STEPS = [
  {
    title: "Apunta la tesis",
    text: "Escribe por qué compras, a qué precio entras y dónde pones el objetivo y el stop.",
    color: "var(--color-b-blue)",
  },
  {
    title: "Vigila por ti",
    text: "El agente sigue precios, noticias y resultados mientras no miras.",
    color: "var(--color-b-purple)",
  },
  {
    title: "Te avisa y propone",
    text: "Cuando algo cambia, te cuenta qué pasó y sugiere el siguiente paso.",
    color: "var(--color-b-cyan)",
  },
  {
    title: "Tú decides",
    text: "Ninguna orden sale sin tu aprobación.",
    color: "var(--color-b-amber)",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-6 pb-8 pt-24">
      <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Del primer apunte a tu aprobación
      </h2>
      <ol className="relative mt-16 grid gap-10 max-lg:ml-3 max-lg:border-l max-lg:border-line max-lg:pl-8 lg:grid-cols-4 lg:gap-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-3 hidden h-px overflow-hidden bg-line lg:block"
        >
          <span className="beam" />
        </div>
        {STEPS.map((step) => (
          <li key={step.title} className="relative lg:pt-12">
            <span
              aria-hidden="true"
              className="absolute top-0 size-6 rounded-full border-2 bg-night max-lg:-left-[2.8rem] lg:left-0"
              style={{ borderColor: step.color, boxShadow: `0 0 18px ${step.color}` }}
            />
            <h3 className="text-lg font-medium text-white">{step.title}</h3>
            <p className="mt-2 max-w-xs leading-relaxed text-dim">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
