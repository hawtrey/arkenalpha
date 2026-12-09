import { WindowsIcon } from "@/components/brand-icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { LATEST_RELEASE, ON_WINDOWS, type Release } from "@/lib/release";
import { cn } from "@/lib/utils";

type Variants = Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, "variant" | "size">;

interface Props extends Variants {
  className?: string;
  release?: Release | null;
  onWindows?: boolean;
}

/**
 * Descarga de la app: el instalador directo en Windows, la página de la versión en otros
 * sistemas y un aviso desactivado, siempre con contorno, mientras no haya ninguna publicada.
 */
export function DownloadButton({
  className,
  release = LATEST_RELEASE,
  onWindows = ON_WINDOWS,
  ...variants
}: Props) {
  if (!release) {
    return (
      <Button disabled size={variants.size} variant="outline" className={cn("gap-2", className)}>
        <WindowsIcon />
        Próximamente para Windows
      </Button>
    );
  }
  const classes = cn(buttonVariants(variants), "gap-2", className);
  if (onWindows) {
    return (
      <a href={release.installer} className={classes}>
        <WindowsIcon />
        Descargar para Windows
      </a>
    );
  }
  return (
    <a href={release.page} target="_blank" rel="noreferrer" className={classes}>
      <WindowsIcon />
      Disponible para Windows
    </a>
  );
}
