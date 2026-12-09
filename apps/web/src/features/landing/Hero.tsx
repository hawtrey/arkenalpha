import { Button, buttonVariants } from "@/components/ui/button";
import { DOWNLOAD_URL } from "@/lib/brand";
import { MarketGlobe } from "./MarketGlobe";

interface Props {
  onCreateAccount?: () => void;
  onOpenAccount?: () => void;
}

export function Hero({ onCreateAccount, onOpenAccount }: Props) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] [background-image:radial-gradient(circle,rgb(213_220_255/0.14)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_65%_35%,black,transparent_72%)]"
      />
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
            <Button
              size="lg"
              disabled={!onCreateAccount && !onOpenAccount}
              onClick={onOpenAccount ?? onCreateAccount}
            >
              {onOpenAccount ? "Ir a mi panel" : "Crear cuenta"}
            </Button>
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Descargar para Windows
            </a>
          </div>
          <p className="mt-5 text-sm text-dim">
            Próximamente. Funcionará con tu cuenta de ChatGPT o de Claude, o con créditos.
          </p>
        </div>
        <div className="lg:-mr-16">
          <MarketGlobe className="mx-auto w-full max-w-3xl lg:-mr-20" />
        </div>
      </section>
    </div>
  );
}
