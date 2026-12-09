import { Button } from "@/components/ui/button";
import { Section } from "./Section";

const PROVIDERS: Record<string, string> = {
  google: "Google",
  github: "GitHub",
  email: "Correo y contraseña",
};

interface Props {
  email: string;
  provider: string;
  onSignOut: () => void;
}

export function AccountInfo({ email, provider, onSignOut }: Props) {
  return (
    <div className="max-w-3xl">
      <Section title="Tu cuenta">
        <dl className="divide-y divide-line border-y border-line">
          <div className="flex justify-between gap-4 py-4">
            <dt className="text-dim">Correo</dt>
            <dd className="text-ink">{email}</dd>
          </div>
          <div className="flex justify-between gap-4 py-4">
            <dt className="text-dim">Forma de entrar</dt>
            <dd className="text-ink">{PROVIDERS[provider] ?? provider}</dd>
          </div>
        </dl>
        <Button variant="outline" className="mt-6" onClick={onSignOut}>
          Cerrar sesión
        </Button>
      </Section>
    </div>
  );
}
