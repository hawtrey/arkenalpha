import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { DOWNLOAD_URL } from "@/lib/brand";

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
const loadSupabase = vi.hoisted(() => vi.fn());
const SESSION_KEY = "sb-test-auth-token";
vi.mock("@/lib/supabase", () => ({ supabaseConfigured: true, SESSION_KEY, loadSupabase }));

const { default: App } = await import("./App");

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  loadSupabase.mockResolvedValue({ auth });
  auth.getSession.mockResolvedValue({ data: { session: null } });
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
  window.history.replaceState(null, "", "/");
});

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function openSignIn() {
  fireEvent.click(await screen.findByRole("button", { name: "Entrar" }));
  expect(window.location.pathname).toBe("/entrar");
  await screen.findByRole("button", { name: "Continuar con correo" });
}

async function openEmailSignIn() {
  await openSignIn();
  fireEvent.click(screen.getByRole("button", { name: "Continuar con correo" }));
  await screen.findByLabelText("Correo");
}

test("crear cuenta registra y pide confirmar el correo", async () => {
  auth.signUp.mockResolvedValue({ error: null });
  render(<App />);
  fireEvent.click(
    (await screen.findAllByRole("button", { name: "Crear cuenta" }))[0] as HTMLElement,
  );
  expect(window.location.pathname).toBe("/registro");
  fireEvent.click(await screen.findByRole("button", { name: "Continuar con correo" }));
  await screen.findByLabelText("Correo");
  fill("Correo", "ana@example.test");
  fill("Contraseña", "clave-segura-123");
  fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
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
  await openEmailSignIn();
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
  await waitFor(() => expect(auth.signOut).toHaveBeenCalled());
});

test("un campo vacío muestra un aviso propio y no llama a Supabase", async () => {
  render(<App />);
  await openEmailSignIn();
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  const alerts = screen.getAllByRole("alert").map((a) => a.textContent);
  expect(alerts).toEqual(["Escribe tu correo.", "Escribe tu contraseña."]);
  expect(auth.signInWithPassword).not.toHaveBeenCalled();
});

test("continuar con Google inicia el flujo OAuth hacia la web", async () => {
  auth.signInWithOAuth.mockResolvedValue({ error: null });
  render(<App />);
  await openSignIn();
  fireEvent.click(screen.getByRole("button", { name: "Continuar con Google" }));
  await waitFor(() =>
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: window.location.origin },
    }),
  );
});

test("la página de registro ofrece Google, GitHub y enlaza los términos", async () => {
  auth.signInWithOAuth.mockResolvedValue({ error: null });
  window.history.replaceState(null, "", "/registro");
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Continuar con GitHub" }));
  await waitFor(() =>
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "github",
      options: { redirectTo: window.location.origin },
    }),
  );
  const hrefs = (name: string) =>
    screen.getAllByRole("link", { name }).map((link) => link.getAttribute("href"));
  expect(hrefs("Términos de uso")).toEqual(["/terminos"]);
  expect(hrefs("Política de privacidad")).toEqual(["/privacidad"]);
});

test("con sesión, /registro lleva al panel", async () => {
  auth.getSession.mockResolvedValue({ data: { session: { user: { email: "ana@example.test" } } } });
  window.history.replaceState(null, "", "/registro");
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe("/panel"));
});

test("el panel tiene pestañas y la de Descargas enlaza al instalador", async () => {
  auth.getSession.mockResolvedValue({
    data: {
      session: { user: { email: "ana@example.test", app_metadata: { provider: "github" } } },
    },
  });
  window.history.replaceState(null, "", "/panel");
  render(<App />);
  const nav = await screen.findByRole("navigation", { name: "Panel" });
  expect(nav.textContent).toBe("ResumenMercadoEconomíaTesisDescargasCuenta");
  fireEvent.click(screen.getByRole("link", { name: "Descargas" }));
  expect(window.location.pathname).toBe("/panel/descargas");
  expect(screen.getByRole("link", { name: "Descargar para Windows" }).getAttribute("href")).toBe(
    DOWNLOAD_URL,
  );
  fireEvent.click(screen.getByRole("link", { name: "Cuenta" }));
  expect(screen.getByText("GitHub")).toBeTruthy();
});

const SESSION = {
  data: { session: { user: { email: "ana@example.test", app_metadata: { provider: "email" } } } },
};

test("Ctrl K abre la paleta y permite saltar a otra sección", async () => {
  auth.getSession.mockResolvedValue(SESSION);
  window.history.replaceState(null, "", "/panel");
  render(<App />);
  await screen.findByRole("navigation", { name: "Panel" });
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  fireEvent.click(await screen.findByRole("option", { name: "Mercado" }));
  expect(window.location.pathname).toBe("/panel/mercado");
});

test("la lista de seguimiento se ordena al pulsar una columna", async () => {
  auth.getSession.mockResolvedValue(SESSION);
  window.history.replaceState(null, "", "/panel/mercado");
  render(<App />);
  const firstRow = async () => (await screen.findAllByRole("rowheader"))[0]?.textContent ?? "";
  expect(await firstRow()).toContain("NVDA");
  fireEvent.click(screen.getByRole("button", { name: /Valor/ }));
  expect(await firstRow()).toContain("ASML");
});

test("sin sesión, el panel vuelve a la portada", async () => {
  window.history.replaceState(null, "", "/panel/mercado");
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe("/"));
});

test("entrar con enlace envía el correo sin crear cuentas nuevas", async () => {
  auth.signInWithOtp.mockResolvedValue({ error: null });
  render(<App />);
  await openSignIn();
  fireEvent.click(screen.getByRole("button", { name: "Entrar con enlace" }));
  await screen.findByLabelText("Correo");
  fill("Correo", "ana@example.test");
  fireEvent.click(screen.getByRole("button", { name: "Enviar enlace" }));
  await screen.findByText(/recibirás un enlace/);
  expect(auth.signInWithOtp).toHaveBeenCalledWith({
    email: "ana@example.test",
    options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
  });
});

test("la portada se pinta antes de descargar Supabase", async () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
  expect(loadSupabase).not.toHaveBeenCalled();
  await waitFor(() => expect(loadSupabase).toHaveBeenCalled());
});

test("con sesión guardada, el correo se ve sin esperar a Supabase", () => {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user: { email: "ana@example.test" } }));
  loadSupabase.mockReturnValue(new Promise(() => {}));
  render(<App />);
  expect(screen.getByText("ana@example.test")).toBeTruthy();
});
