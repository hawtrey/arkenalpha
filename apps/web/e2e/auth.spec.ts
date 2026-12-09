import { expect, type Page, test } from "@playwright/test";
import { clearMailbox, verificationLink } from "./mailbox.ts";

const PASSWORD = "clave-segura-123";

const newEmail = () => `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.test`;

async function fillCredentials(page: Page, email: string, password: string) {
  await page.getByRole("textbox", { name: "Correo" }).fill(email);
  await page.getByRole("textbox", { name: "Contraseña" }).fill(password);
}

async function openEmailSignIn(page: Page) {
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/entrar$/);
  await page.getByRole("button", { name: "Continuar con correo" }).click();
}

async function register(page: Page, email: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Crear cuenta" }).first().click();
  await expect(page).toHaveURL(/\/registro$/);
  await page.getByRole("button", { name: "Continuar con correo" }).click();
  await fillCredentials(page, email, PASSWORD);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Revisa tu correo")).toBeVisible();
  await page.goto(await verificationLink(email));
  await expect(page.getByText(email)).toBeVisible();
}

test.beforeEach(clearMailbox);

test("registro, confirmación, salir y volver a entrar", async ({ page }) => {
  const email = newEmail();
  await register(page, email);

  await page.getByRole("button", { name: "Salir" }).click();
  await openEmailSignIn(page);
  await fillCredentials(page, email, "otra-clave-mala-1");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByRole("alert")).toHaveText("Correo o contraseña incorrectos.");

  await fillCredentials(page, email, PASSWORD);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/panel$/);
  await expect(page.getByText(email)).toBeVisible();
});

test("recuperar la contraseña y entrar con la nueva", async ({ page }) => {
  const email = newEmail();
  await register(page, email);
  await page.getByRole("button", { name: "Salir" }).click();

  await clearMailbox();
  await openEmailSignIn(page);
  await page.getByRole("button", { name: "He olvidado la contraseña" }).click();
  await page.getByRole("textbox", { name: "Correo" }).fill(email);
  await page.getByRole("button", { name: "Enviar enlace" }).click();
  await expect(page.getByText("recibirás un enlace")).toBeVisible();

  await page.goto(await verificationLink(email));
  await page.getByRole("textbox", { name: "Contraseña" }).fill("nueva-clave-segura-456");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL(/\/panel$/);
  await page.getByRole("button", { name: "Salir" }).click();

  await openEmailSignIn(page);
  await fillCredentials(page, email, "nueva-clave-segura-456");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByText(email)).toBeVisible();
});

test("los campos vacíos muestran avisos propios", async ({ page }) => {
  await page.goto("/");
  await openEmailSignIn(page);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByRole("alert")).toHaveText([
    "Escribe tu correo.",
    "Escribe tu contraseña.",
  ]);
});
