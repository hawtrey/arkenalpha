import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Aparece desde abajo al entrar en pantalla. */
export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Hijos que entran en cadena, uno tras otro. */
export function Stagger({ children }: { children: ReactNode[] }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.12 }}
      className="flex flex-col gap-4"
    >
      {children.map((child, i) => (
        <motion.div
          // biome-ignore lint/suspicious/noArrayIndexKey: lista fija
          key={i}
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.72, ease: EASE }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

/** Tarjeta que se levanta al pasar el ratón y se hunde al pulsar. */
export function HoverCard({ children }: { children: ReactNode }) {
  return (
    <motion.div
      whileHover={{ y: -6, borderColor: "#7aa2f7" }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="rounded-xl border border-line bg-surface p-6"
    >
      {children}
    </motion.div>
  );
}

/** Número que cuenta hasta su valor al entrar en pantalla. */
export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const value = useMotionValue(0);
  const text = useTransform(value, (v) => `${Math.round(v).toLocaleString("es-ES")}${suffix}`);

  useEffect(() => {
    if (inView) animate(value, to, { duration: 1.6, ease: EASE });
  }, [inView, to, value]);

  return <motion.span ref={ref}>{text}</motion.span>;
}

/** Texto en dos tonos: lo importante en blanco, el resto apagado. */
export function TwoTone({ strong, rest }: { strong: string; rest: string }) {
  return (
    <p className="text-2xl leading-snug">
      <strong className="font-semibold text-white">{strong}</strong>{" "}
      <span className="text-muted">{rest}</span>
    </p>
  );
}

/** Cinta que se desplaza sin parar. */
export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="overflow-hidden border-y border-line py-3 font-mono text-sm text-muted">
      <motion.div
        className="flex w-max gap-10"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 24, ease: "linear", repeat: Number.POSITIVE_INFINITY }}
      >
        {[...items, ...items].map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: lista duplicada a propósito
          <span key={i}>{item}</span>
        ))}
      </motion.div>
    </div>
  );
}
