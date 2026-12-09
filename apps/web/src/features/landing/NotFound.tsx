import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

interface Props {
  homeHref: string;
}

export function NotFound({ homeHref }: Props) {
  return (
    <section className="mx-auto max-w-3xl px-6 pb-24 pt-16 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-white">Esta página no existe</h1>
      <p className="mt-4 text-dim">
        Puede que el enlace esté mal escrito o que la página ya no esté.
      </p>
      <a href={homeHref} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-8")}>
        Volver a la portada
      </a>
    </section>
  );
}
