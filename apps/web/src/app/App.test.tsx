import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { DownloadButton } from "@/features/landing/DownloadButton";
import { REPO_URL } from "@/lib/brand";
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
  const pending = [
    /Entrar/,
    /Crear cuenta/,
    /Conectar ChatGPT/,
    /Conectar Claude/,
    /Ver créditos/,
    /Próximamente para Windows/,
  ];
  for (const name of pending) {
    for (const button of screen.getAllByRole<HTMLButtonElement>("button", { name })) {
      expect(button.disabled).toBe(true);
    }
  }
  expect(screen.getAllByText(/Próximamente/).length).toBeGreaterThan(0);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Aprobar" }).disabled).toBe(false);
});

test("aprobar la orden de ejemplo anima la respuesta con LazyMotion", async () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Aprobar" }));
  expect(await screen.findByText("Aprobada. La orden está en camino.")).toBeTruthy();
});

test("sin versión publicada la descarga avisa y la cabecera y el pie enlazan al repositorio", () => {
  render(<App />);
  const header = within(screen.getByRole("banner"));
  const download = header.getByRole("button", { name: "Próximamente para Windows" });
  expect(download.hasAttribute("disabled")).toBe(true);
  const footer = within(screen.getByRole("contentinfo"));
  expect(footer.getByRole("link", { name: "Código en GitHub" }).getAttribute("href")).toBe(
    REPO_URL,
  );
  expect(header.getByRole("link", { name: "Código en GitHub" }).getAttribute("href")).toBe(
    REPO_URL,
  );
});

test("con versión publicada, Windows descarga el instalador y el resto ve la versión", () => {
  const release = {
    installer: `${REPO_URL}/x.exe`,
    page: `${REPO_URL}/releases/v1`,
    version: "v1",
  };
  const { rerender } = render(<DownloadButton release={release} onWindows />);
  const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href");
  expect(href("Descargar para Windows")).toBe(release.installer);
  rerender(<DownloadButton release={release} onWindows={false} />);
  expect(href("Disponible para Windows")).toBe(release.page);
});

test("el menú móvil se abre, lleva a las secciones y se cierra con Escape", () => {
  render(<App />);
  const toggle = screen.getByRole("button", { name: "Abrir menú" });
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  const menu = within(
    document.getElementById(toggle.getAttribute("aria-controls") ?? "") as HTMLElement,
  );
  expect(menu.getByRole("link", { name: "Preguntas" }).getAttribute("href")).toBe("/#preguntas");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(toggle);
});

test("el primer elemento enfocable salta al contenido principal", () => {
  render(<App />);
  const skip = screen.getByRole("link", { name: "Saltar al contenido" });
  expect(skip.getAttribute("href")).toBe("#contenido");
  expect(screen.getByRole("main").id).toBe("contenido");
});

test("una dirección que no existe muestra la página no encontrada", () => {
  window.history.replaceState(null, "", "/no-existe");
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Esta página no existe");
  expect(screen.getByRole("link", { name: "Volver a la portada" }).getAttribute("href")).toBe("/");
  window.history.replaceState(null, "", "/");
});
