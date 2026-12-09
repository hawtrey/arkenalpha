const QUESTIONS = [
  {
    q: "¿Ejecuta órdenes por mí?",
    a: "No. Propone y espera tu aprobación: sin tu visto bueno no se envía nada.",
  },
  {
    q: "¿Qué IA necesito?",
    a: "Tu cuenta de ChatGPT o de Claude. Si no tienes ninguna, podrás comprar créditos. Todavía no está disponible.",
  },
  {
    q: "¿En qué sistemas funciona?",
    a: "La app es para Windows. Esta web sirve para tu cuenta y para descargarla.",
  },
  {
    q: "¿Es asesoramiento financiero?",
    a: "No. Es una herramienta de análisis y las decisiones son siempre tuyas.",
  },
  {
    q: "¿Dónde se guardan mis tesis?",
    a: "En tu cuenta, en una base de datos alojada en Europa y protegida para que solo tú veas tus datos.",
  },
] as const;

export function Faq() {
  return (
    <section id="preguntas" className="mx-auto max-w-3xl px-6 py-24">
      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Preguntas frecuentes
      </h2>
      <div className="mt-10 divide-y divide-line border-y border-line">
        {QUESTIONS.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm text-lg text-white marker:hidden focus-visible:text-b-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                aria-hidden="true"
                className="text-2xl text-dim transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 max-w-xl leading-relaxed text-dim">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
