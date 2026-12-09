/// <reference lib="dom" />
import { expect, type Page, test } from "@playwright/test";

// Las capturas quedan en la carpeta de resultados (playwright.config.ts) para revisarlas.
const VIEWPORTS = {
  escritorio: { width: 1440, height: 900 },
  movil: { width: 390, height: 844 },
} as const;
const PAGES = { portada: "/", entrar: "/entrar" } as const;

// Sin animación, el gráfico se dibuja entero y las capturas salen iguales cada vez.
test.use({ reducedMotion: "reduce" });

async function settle(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  // El fundido de entrada sigue con movimiento reducido: se espera a que el titular esté opaco.
  await page.waitForFunction(() => {
    for (
      let node: HTMLElement | null = document.querySelector("h1");
      node;
      node = node.parentElement
    ) {
      if (getComputedStyle(node).opacity !== "1") return false;
    }
    return true;
  });
}

async function expectNoSideScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

for (const [device, viewport] of Object.entries(VIEWPORTS)) {
  test.describe(device, () => {
    test.use({ viewport });

    for (const [name, path] of Object.entries(PAGES)) {
      test(`${name} cabe en pantalla`, async ({ page }, info) => {
        await settle(page, path);
        await expectNoSideScroll(page);
        await page.screenshot({ path: info.outputPath(`${name}.png`) });
        await page.screenshot({ path: info.outputPath(`${name}-completa.png`), fullPage: true });
      });
    }
  });
}

test.describe("movil", () => {
  test.use({ viewport: VIEWPORTS.movil });

  test("el menú lleva a una sección y se cierra", async ({ page }, info) => {
    await settle(page, "/");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page.screenshot({ path: info.outputPath("menu.png") });
    await page.getByRole("link", { name: "Preguntas" }).click();
    await expect(page).toHaveURL(/#preguntas$/);
    await expect(page.getByRole("button", { name: "Abrir menú" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});

test.describe("escritorio", () => {
  test.use({ viewport: VIEWPORTS.escritorio });

  test("la navegación marca la sección que se está leyendo", async ({ page }, info) => {
    await settle(page, "/#conecta");
    const nav = page.getByRole("navigation", { name: "Principal" });
    await expect(nav.getByRole("link", { name: "Conecta tu IA" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
    await page.screenshot({ path: info.outputPath("cabecera-desplazada.png") });
  });

  test("con el teclado, lo primero es saltar al contenido", async ({ page }) => {
    await settle(page, "/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });
});
