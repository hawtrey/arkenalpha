import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { DOWNLOAD_URL, REPO_URL } from "@/lib/brand";
import App from "./App";

// Sin Supabase configurado, la web debe seguir funcionando.
vi.mock("@/lib/supabase", () => ({
  supabaseConfigured: false,
  SESSION_KEY: "",
  loadSupabase: () => Promise.reject(new Error("Supabase no está configurado")),
}));

test("la portada muestra el titular, la marca y el pie", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Invierte con tesis, no con impulsos.",
  );
  expect(screen.getByRole("link", { name: "ArkenAlpha" })).toBeDefined();
  expect(screen.getByRole("contentinfo").textContent).toContain("no asesoramiento financiero");
});

test("los botones sin función aún están desactivados y anunciados", () => {
  render(<App />);
  const pending = [/Entrar/, /Crear cuenta/, /Conectar ChatGPT/, /Conectar Claude/, /Ver créditos/];
  for (const name of pending) {
    for (const button of screen.getAllByRole<HTMLButtonElement>("button", { name })) {
      expect(button.disabled).toBe(true);
    }
  }
  for (const link of screen.getAllByRole("link", { name: "Descargar para Windows" })) {
    expect(link.getAttribute("href")).toBe(DOWNLOAD_URL);
  }
  expect(screen.getAllByText(/Próximamente/).length).toBeGreaterThan(0);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Aprobar" }).disabled).toBe(false);
});

test("aprobar la orden de ejemplo anima la respuesta con LazyMotion", async () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Aprobar" }));
  expect(await screen.findByText("Aprobada. La orden está en camino.")).toBeTruthy();
});

test("la cabecera enlaza al repositorio oficial y a la descarga", () => {
  render(<App />);
  const header = screen.getByRole("banner");
  const link = (name: string) => within(header).getByRole("link", { name }).getAttribute("href");
  expect(link("ArkenAlpha en GitHub")).toBe(REPO_URL);
  expect(link("Descargar para Windows")).toBe(DOWNLOAD_URL);
  expect(DOWNLOAD_URL.startsWith(REPO_URL)).toBe(true);
});
