import { Command } from "cmdk";
import { DOWNLOAD_URL } from "@/lib/brand";
import { TABS } from "./tabs";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (to: string) => void;
  onSignOut: () => void;
}

const ITEM =
  "flex cursor-pointer items-center rounded-md px-3 py-2 text-sm text-ink data-[selected=true]:bg-line data-[selected=true]:text-white";
const GROUP =
  "px-1 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-dim";

export function CommandPalette({ open, onOpenChange, onNavigate, onSignOut }: Props) {
  const run = (action: () => void) => () => {
    onOpenChange(false);
    action();
  };
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Buscar en el panel"
      overlayClassName="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
      contentClassName="fixed left-1/2 top-[18%] z-50 w-[min(34rem,92vw)] -translate-x-1/2 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
    >
      <Command.Input
        placeholder="Ir a una sección o ejecutar una acción…"
        className="w-full border-b border-line bg-transparent px-4 py-3.5 text-ink outline-none placeholder:text-dim"
      />
      <Command.List className="max-h-[26rem] overflow-y-auto p-1">
        <Command.Empty className="px-4 py-6 text-center text-sm text-dim">
          Nada coincide con tu búsqueda.
        </Command.Empty>
        <Command.Group heading="Ir a" className={GROUP}>
          {TABS.map((tab) => (
            <Command.Item key={tab.id} className={ITEM} onSelect={run(() => onNavigate(tab.path))}>
              {tab.label}
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Acciones" className={GROUP}>
          <Command.Item
            className={ITEM}
            onSelect={run(() => window.open(DOWNLOAD_URL, "_blank", "noreferrer"))}
          >
            Descargar para Windows
          </Command.Item>
          <Command.Item className={ITEM} onSelect={run(onSignOut)}>
            Cerrar sesión
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
