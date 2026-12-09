import { domMax, LazyMotion, m } from "motion/react";
import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { TABS, type Tab } from "./tabs";

interface Props {
  active: Tab;
  email: string;
  homeHref: string;
  onNavigate: (to: string) => void;
  onSignOut: () => void;
  onSearch: () => void;
}

function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
}

export function DashboardHeader({
  active,
  email,
  homeHref,
  onNavigate,
  onSignOut,
  onSearch,
}: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-night/85 backdrop-blur">
      <div className="mx-auto flex max-w-[88rem] items-center gap-6 px-6 lg:px-12">
        <a href={homeHref} className="flex shrink-0 items-center gap-2.5 font-semibold text-white">
          <img src="/favicon.svg" alt="" className="size-8" />
          <span className="hidden sm:inline">ArkenAlpha</span>
        </a>
        {/* La línea que se desliza entre pestañas necesita las animaciones de diseño (domMax). */}
        <LazyMotion features={domMax}>
          <nav aria-label="Panel" className="-mb-px flex flex-1 gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const current = tab.id === active.id;
              return (
                <a
                  key={tab.id}
                  href={tab.path}
                  aria-current={current ? "page" : undefined}
                  onClick={(e) => {
                    if (!isPlainClick(e)) return;
                    e.preventDefault();
                    onNavigate(tab.path);
                  }}
                  className={`relative shrink-0 px-3 py-4 text-sm transition-colors ${current ? "text-white" : "text-dim hover:text-ink"}`}
                >
                  {tab.label}
                  {current && (
                    <m.span
                      layoutId="tab-underline"
                      className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-b-blue"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </LazyMotion>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onSearch}
            className="hidden items-center gap-3 rounded-md border border-line px-3 py-1.5 text-sm text-dim transition-colors hover:text-ink md:flex"
          >
            Buscar
            <kbd className="rounded bg-line px-1.5 text-xs">Ctrl K</kbd>
          </button>
          <span className="hidden max-w-40 truncate text-sm text-dim xl:inline">{email}</span>
          <Button variant="outline" size="sm" onClick={onSignOut}>
            Salir
          </Button>
        </div>
      </div>
    </header>
  );
}
