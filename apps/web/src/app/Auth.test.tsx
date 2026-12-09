import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signInWithOAuth: vi.fn(),
  signInWithOtp: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
}));
vi.mock("@/lib/supabase", () => ({ supabase: { auth } }));

const { default: App } = await import("./App");

beforeEach(() => {
  vi.resetAllMocks();
  auth.getSession.mockResolvedValue({ data: { session: null } });
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
});

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

test("crear cuenta registra y pide confirmar el correo", async () => {
  auth.signUp.mockResolvedValue({ error: null });
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Crear cuenta" }));
  fill("Correo", "ana@example.test");
  fill("Contraseña", "clave-segura-123");
  fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
  await screen.findByText(/Revisa tu correo/);
  expect(auth.signUp).toHaveBeenCalledWith({
    email: "ana@example.test",
    password: "clave-segura-123",
    options: { emailRedirectTo: window.location.origin },
  });
});

test("un error al entrar se muestra sin cerrar el formulario", async () => {
  auth.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials" } });
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Entrar" }));
  fill("Correo", "ana@example.test");
  fill("Contraseña", "mala-clave-123");
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  await waitFor(() =>
    expect(screen.getByRole("alert").textContent).toBe("Correo o contraseña incorrectos."),
  );
});

test("con sesión se ve el correo y se puede salir", async () => {
  auth.getSession.mockResolvedValue({ data: { session: { user: { email: "ana@example.test" } } } });
  auth.signOut.mockResolvedValue({ error: null });
  render(<App />);
  await screen.findByText("ana@example.test");
  fireEvent.click(screen.getByRole("button", { name: "Salir" }));
  expect(auth.signOut).toHaveBeenCalled();
});

test("un campo vacío muestra un aviso propio y no llama a Supabase", async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Entrar" }));
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  const alerts = screen.getAllByRole("alert").map((a) => a.textContent);
  expect(alerts).toEqual(["Escribe tu correo.", "Escribe tu contraseña."]);
  expect(auth.signInWithPassword).not.toHaveBeenCalled();
});

test("continuar con Google inicia el flujo OAuth hacia la web", async () => {
  auth.signInWithOAuth.mockResolvedValue({ error: null });
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Entrar" }));
  fireEvent.click(screen.getByRole("button", { name: "Continuar con Google" }));
  await waitFor(() =>
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: window.location.origin },
    }),
  );
});

test("entrar con enlace envía el correo sin crear cuentas nuevas", async () => {
  auth.signInWithOtp.mockResolvedValue({ error: null });
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Entrar" }));
  fireEvent.click(screen.getByRole("button", { name: "Entrar con enlace" }));
  fill("Correo", "ana@example.test");
  fireEvent.click(screen.getByRole("button", { name: "Enviar enlace" }));
  await screen.findByText(/recibirás un enlace/);
  expect(auth.signInWithOtp).toHaveBeenCalledWith({
    email: "ana@example.test",
    options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
  });
});
