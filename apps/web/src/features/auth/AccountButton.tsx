import { Button } from "@/components/ui/button";

interface Props {
  available: boolean;
  email: string | null;
  onSignIn: () => void;
  onAccount: () => void;
  onSignOut: () => void;
}

export function AccountButton({ available, email, onSignIn, onAccount, onSignOut }: Props) {
  if (email) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="mr-1.5 hidden max-w-48 truncate text-sm text-ink lg:inline">{email}</span>
        <Button variant="outline" className="h-9 px-3.5 text-sm" onClick={onAccount}>
          Mi panel
        </Button>
        <Button variant="ghost" className="h-9 px-3.5 text-sm" onClick={onSignOut}>
          Salir
        </Button>
      </div>
    );
  }
  return (
    <Button
      variant="ghost"
      className="h-9 px-3.5 text-sm"
      disabled={!available}
      title={available ? undefined : "Próximamente"}
      onClick={onSignIn}
    >
      Entrar
    </Button>
  );
}
