import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import App from "./App";

// Sin Supabase configurado, la web debe seguir funcionando.
vi.mock("@/lib/supabase", () => ({ supabase: null }));

test("la portada muestra el titular, la marca y el pie", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Cada tesis es una rama.");
  expect(screen.getByRole("link", { name: "ArkenAlpha" })).toBeDefined();
  expect(screen.getByRole("contentinfo").textContent).toContain("no asesoramiento financiero");
});

test("los botones sin función aún están desactivados y anunciados", () => {
  render(<App />);
  const pending = [
    /Entrar/,
    /Crear cuenta/,
    /Descargar para Windows/,
    /Conectar ChatGPT/,
    /Conectar Claude/,
    /Ver créditos/,
  ];
  for (const name of pending) {
    expect(screen.getByRole<HTMLButtonElement>("button", { name }).disabled).toBe(true);
  }
  expect(screen.getAllByText(/Próximamente/).length).toBeGreaterThan(0);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Aprobar" }).disabled).toBe(false);
});
