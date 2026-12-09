import { BRAND } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl border-t border-line px-6 py-10 text-sm text-dim">
      <img src="/logo.svg" alt="" className="mx-auto mb-6 size-32" />
      <p className="text-center">
        {BRAND} es una herramienta de análisis, no asesoramiento financiero. Versión de prueba.
      </p>
    </footer>
  );
}
