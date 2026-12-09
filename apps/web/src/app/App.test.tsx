import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App";

test("la portada muestra el titular, la marca y el pie", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Cada tesis es una rama.");
  expect(screen.getByRole("link", { name: "ArkenAlpha" })).toBeDefined();
  expect(screen.getByRole("contentinfo").textContent).toContain("no asesoramiento financiero");
});
