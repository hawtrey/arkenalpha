import { useEffect, useState } from "react";
import { AccountInfo } from "./AccountInfo";
import { CommandPalette } from "./CommandPalette";
import { DashboardHeader } from "./DashboardHeader";
import { Downloads } from "./Downloads";
import { Economy } from "./Economy";
import { IndexStrip } from "./IndexStrip";
import { NextSteps } from "./NextSteps";
import { INDICES, MACRO, STEPS, THESES, WATCHLIST } from "./sample-data";
import { ThesisList } from "./ThesisList";
import { ThesisTree } from "./ThesisTree";
import { type Tab, tabAt } from "./tabs";
import { Watchlist } from "./Watchlist";

const TODAY = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });

interface Props {
  path: string;
  email: string;
  provider: string;
  homeHref: string;
  onNavigate: (to: string) => void;
  onSignOut: () => void;
}

function View({
  tab,
  email,
  provider,
  onSignOut,
}: Pick<Props, "email" | "provider" | "onSignOut"> & { tab: Tab }) {
  switch (tab.id) {
    case "mercado":
      return (
        <div className="space-y-12">
          <IndexStrip quotes={INDICES} />
          <Watchlist items={WATCHLIST} />
        </div>
      );
    case "economia":
      return <Economy items={MACRO} />;
    case "tesis":
      return (
        <div className="space-y-12">
          <ThesisList theses={THESES} />
          <NextSteps steps={STEPS} theses={THESES} />
        </div>
      );
    case "descargas":
      return <Downloads />;
    case "cuenta":
      return <AccountInfo email={email} provider={provider} onSignOut={onSignOut} />;
    default:
      return (
        <div className="space-y-12">
          <IndexStrip quotes={INDICES} />
          <ThesisTree theses={THESES} />
          <NextSteps steps={STEPS} theses={THESES} />
        </div>
      );
  }
}

export function Dashboard({ path, email, provider, homeHref, onNavigate, onSignOut }: Props) {
  const tab = tabAt(path);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const open = THESES.filter((t) => t.closed === undefined).length;
  return (
    <div className="min-h-dvh bg-night">
      <DashboardHeader
        active={tab}
        email={email}
        homeHref={homeHref}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
        onSearch={() => setPaletteOpen(true)}
      />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />
      <main className="mx-auto max-w-[88rem] px-6 py-10 lg:px-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-white first-letter:uppercase">
              {tab.id === "resumen" ? TODAY.format(new Date()) : tab.label}
            </h1>
            {tab.id === "resumen" && (
              <p className="mt-1 text-dim">
                Tienes {open} {open === 1 ? "tesis abierta" : "tesis abiertas"} y {STEPS.length}{" "}
                cosas pendientes.
              </p>
            )}
          </div>
          {tab.sample && (
            <span className="rounded-full border border-b-amber/40 px-3 py-1 text-xs text-b-amber">
              Datos de ejemplo
            </span>
          )}
        </div>
        <View tab={tab} email={email} provider={provider} onSignOut={onSignOut} />
      </main>
    </div>
  );
}
