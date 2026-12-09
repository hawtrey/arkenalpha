import { BRAND } from "@/lib/brand";
import { LegalPage, Section } from "./LegalPage";

export function TermsPage() {
  return (
    <LegalPage title="Términos de uso" updated="9 de diciembre de 2026">
      <Section title="1. Qué es el servicio">
        <p>
          {BRAND} es una herramienta para guardar tus tesis de inversión, vigilar el mercado y
          recibir propuestas de siguiente paso. Está en versión de prueba y puede cambiar o
          interrumpirse sin previo aviso.
        </p>
      </Section>
      <Section title="2. No es asesoramiento financiero">
        <p>
          Nada de lo que muestra {BRAND} es una recomendación personalizada de inversión. Las
          decisiones y las órdenes son siempre tuyas; la herramienta no ejecuta ninguna sin tu
          aprobación. Invertir conlleva riesgo de pérdida.
        </p>
      </Section>
      <Section title="3. Tu cuenta">
        <p>
          Puedes registrarte con tu correo, con Google o con GitHub. Eres responsable de mantener
          seguro tu acceso y de la actividad que se haga con tu cuenta.
        </p>
      </Section>
      <Section title="4. Uso aceptable">
        <p>
          No uses el servicio para actividades ilegales, para intentar acceder a datos de otras
          personas ni para sobrecargarlo o interferir en su funcionamiento.
        </p>
      </Section>
      <Section title="5. Responsabilidad">
        <p>
          El servicio se ofrece «tal cual», sin garantías de disponibilidad ni de que los datos de
          mercado estén libres de errores o retrasos. En la medida que permita la ley, {BRAND} no
          responde de pérdidas derivadas de su uso.
        </p>
      </Section>
      <Section title="6. Baja de la cuenta">
        <p>
          Puedes dejar de usar el servicio y pedir la eliminación de tu cuenta en cualquier momento.
        </p>
      </Section>
    </LegalPage>
  );
}
