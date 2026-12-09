import { MarketChart } from "@/components/market/MarketChart";
import { Button, buttonVariants } from "@/components/ui/button";
import { DOWNLOAD_URL } from "@/lib/brand";

interface Props {
  onCreateAccount?: () => void;
  onOpenAccount?: () => void;
}

export function Hero({ onCreateAccount, onOpenAccount }: Props) {
  return (
    <div className="relative isolate overflow-hidden lg:min-h-[42rem]">
      <section className="mx-auto max-w-6xl px-6 pt-10 lg:pb-40 lg:pt-20">
        <div className="max-w-xl">
          <h1 className="text-5xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl">
            Invierte con tesis, no con impulsos.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-dim">
            Apunta por qué compras cada posición. ArkenAlpha vigila precios, noticias y resultados
            mientras no miras y te propone el siguiente paso. Tú apruebas cada orden.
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
      </section>
      <MarketChart
        label="Gráfico de ejemplo de un índice que sube un 41,3 % con una corrección a mitad de camino"
        className="-z-10 mt-6 h-80 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-full lg:w-[70%] lg:[mask-image:linear-gradient(to_right,transparent,black_35%)]"
      />
      <p className="px-6 pb-6 text-right text-xs text-dim lg:absolute lg:bottom-5 lg:right-24 lg:p-0">
        Índice de ejemplo, no son datos reales.
      </p>
    </div>
  );
}
