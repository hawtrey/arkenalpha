import type { ReactNode } from "react";

interface Props {
  title: string;
  hint?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Section({ title, hint, aside, children, className = "" }: Props) {
  return (
    <section className={`border-t border-line pt-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 className="text-lg font-medium text-white">{title}</h2>
          {hint && <p className="mt-1 max-w-xl text-sm text-dim">{hint}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
