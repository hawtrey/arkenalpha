import { type RefObject, useEffect, useState } from "react";

/** Franja central de la pantalla que decide qué sección se está leyendo. */
const READING_BAND = "-45% 0px -54% 0px";

/** Si la página se ha desplazado: el centinela de arriba ha salido de la pantalla. */
export function useScrolled(sentinel: RefObject<HTMLElement | null>) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const element = sentinel.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setScrolled(entry ? !entry.isIntersecting : false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [sentinel]);
  return scrolled;
}

/** Id de la sección que cruza el centro de la pantalla, o null entre secciones. */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const sections = ids.flatMap((id) => document.getElementById(id) ?? []);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          setActive((current) => {
            if (isIntersecting) return target.id;
            return current === target.id ? null : current;
          });
        }
      },
      { rootMargin: READING_BAND },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [ids]);
  return active;
}
