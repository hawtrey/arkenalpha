import { Button } from "@/components/ui/button";
import { BranchGraph } from "./BranchGraph";

export function Hero({ onCreateAccount }: { onCreateAccount?: () => void }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-12 pt-10 lg:grid-cols-[5fr_7fr] lg:pt-16">
      <div className="max-w-xl">
        <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl">
          Cada tesis es una rama.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-dim">
          Guarda lo que piensas de cada posición, vigila el mercado mientras no estás y te propone
          el siguiente paso. Tú apruebas cada orden.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button size="lg" disabled={!onCreateAccount} onClick={onCreateAccount}>
            Crear cuenta
          </Button>
          <Button size="lg" variant="outline" disabled>
            Descargar para Windows
          </Button>
        </div>
        <p className="mt-5 text-sm text-dim">
          Próximamente. Funcionará con tu cuenta de ChatGPT o de Claude, o con créditos.
        </p>
      </div>
      <div className="lg:-mr-16">
        <BranchGraph />
      </div>
    </section>
  );
}
