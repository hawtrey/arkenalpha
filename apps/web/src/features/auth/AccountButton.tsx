import { Button } from "@/components/ui/button";

interface Props {
  available: boolean;
  email: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AccountButton({ available, email, onSignIn, onSignOut }: Props) {
  if (email) {
    return (
      <div className="flex items-center gap-3">
        <span className="hidden max-w-48 truncate text-ink sm:inline">{email}</span>
        <Button variant="outline" size="sm" onClick={onSignOut}>
          Salir
        </Button>
      </div>
    );
  }
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={!available}
      title={available ? undefined : "Próximamente"}
      onClick={onSignIn}
    >
      Entrar
    </Button>
  );
}
