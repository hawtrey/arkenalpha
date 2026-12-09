<p align="center">
  <img src="assets/brand/banner.svg" alt="ArkenAlpha. Invierte con tesis, no con impulsos. Gráfico del S&amp;P 500 en el último año." width="100%">
</p>

<p align="center">
  <img alt="Estado: versión de prueba" src="https://img.shields.io/badge/estado-versi%C3%B3n%20de%20prueba-e0af68?style=flat-square">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-7dcfff?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-7aa2f7?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-bb9af7?style=flat-square&logo=vite&logoColor=white">
  <img alt="Licencia propietaria" src="https://img.shields.io/badge/licencia-propietaria-1b2340?style=flat-square">
</p>

## Cómo funciona

Apunta por qué compras cada posición. ArkenAlpha vigila precios, noticias y resultados mientras no miras
y te propone el siguiente paso. Tú apruebas cada orden. Funciona con tu cuenta de ChatGPT o Claude, o con créditos.

<p align="center">
  <img src="assets/brand/como-funciona.svg" alt="Del primer apunte a tu aprobación: apunta la tesis, ArkenAlpha vigila por ti, te avisa y propone el siguiente paso, y tú decides. Ninguna orden sale sin tu aprobación." width="100%">
</p>

## Estado

Hoy el repositorio contiene la **web** y las **cuentas de usuario**, publicadas en
[arkenalpha.ivamba1998.workers.dev](https://arkenalpha.ivamba1998.workers.dev) (Cloudflare) sobre una base
de datos Supabase en producción, con seguridad por filas, pruebas y copias de seguridad.

- **Portada:** el S&P 500 real del último año (se actualiza en cada despliegue), vista previa de la app,
  flujo de uso, conexión con tu IA y preguntas frecuentes. La descarga para Windows aparece sola al publicar
  una versión.
- **Acceso:** páginas propias `/entrar` y `/registro` con correo (contraseña o enlace), Google o GitHub;
  términos y privacidad (borrador).
- **Panel** (`/panel`, solo con sesión): resumen, mercado, economía, tesis, descargas y cuenta, con ⌘K y datos de ejemplo.

El resto del producto descrito arriba, la app de escritorio, está en desarrollo.

## Empezar

Requisitos: Node 24 y pnpm 11.

```bash
pnpm install
pnpm dev      # web en local
pnpm check    # formato, lint, tipos, pruebas, build y código sin usar
```

## Mapa

```
apps/web/        la web
assets/brand/    logo, avatar y portada
docs/            arquitectura y decisiones
scripts/         utilidades del repositorio
supabase/        base de datos, seguridad y pruebas
```

[Cómo se trabaja](CONTRIBUTING.md) · [Arquitectura](docs/arquitectura.md) · [Supabase](docs/supabase.md) · [Operaciones](docs/supabase-operaciones.md) · [Decisiones](docs/decisiones/)

## Aviso

ArkenAlpha es una herramienta de análisis, no asesoramiento financiero. Datos del S&P 500: S&P Dow Jones
Indices, vía [FRED](https://fred.stlouisfed.org/series/SP500).

## Licencia

Software propietario. Todos los derechos reservados; ver [LICENSE](LICENSE).
