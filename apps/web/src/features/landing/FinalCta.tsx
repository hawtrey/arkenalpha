import { Button, buttonVariants } from "@/components/ui/button";
import { DOWNLOAD_URL } from "@/lib/brand";

interface Props {
  onCreateAccount?: () => void;
  onOpenAccount?: () => void;
}

export function FinalCta({ onCreateAccount, onOpenAccount }: Props) {
  return (
    <section className="relative mx-auto max-w-6xl overflow-hidden border-t border-line px-6 py-28 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgb(122_162_247/0.14),transparent_70%)]"
      />
      <h2 className="relative text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Empieza con una tesis.
      </h2>
      <p className="relative mx-auto mt-4 max-w-md text-dim">
        Crea tu cuenta, descarga la app y apunta por qué compras tu primera posición.
      </p>
      <div className="relative mt-9 flex flex-wrap justify-center gap-3">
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
    </section>
  );
}
