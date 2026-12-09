import { BRAND } from "@/lib/brand";
import { LegalPage, Section } from "./LegalPage";

export function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidad" updated="9 de diciembre de 2026">
      <Section title="1. Qué datos tratamos">
        <p>
          Tu correo electrónico y, si entras con Google o GitHub, el nombre y la imagen de perfil
          que esos servicios compartan. También guardamos lo que escribes en {BRAND}, como tus
          tesis.
        </p>
      </Section>
      <Section title="2. Para qué los usamos">
        <p>
          Para crear y proteger tu cuenta, prestarte el servicio y enviarte los correos necesarios
          (confirmación, enlaces de acceso y recuperación). No vendemos tus datos.
        </p>
      </Section>
      <Section title="3. Dónde se guardan">
        <p>
          Usamos proveedores de infraestructura para alojar la web y la base de datos (Supabase y
          Cloudflare). La base de datos está en una región europea.
        </p>
      </Section>
      <Section title="4. Tus derechos">
        <p>
          Puedes pedir acceso, rectificación, eliminación, oposición, limitación y portabilidad de
          tus datos, y reclamar ante la Agencia Española de Protección de Datos.
        </p>
      </Section>
      <Section title="5. Cookies">
        <p>
          Solo usamos almacenamiento técnico para mantener tu sesión iniciada. No usamos cookies
          publicitarias.
        </p>
      </Section>
    </LegalPage>
  );
}
