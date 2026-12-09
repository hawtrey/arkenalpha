import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom no implementa estas APIs y las usa "motion".
class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", ObserverStub);
vi.stubGlobal("ResizeObserver", ObserverStub);
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
}));

// jsdom no dibuja canvas: los gráficos de mercado quedan sin contexto. No es un mock para que
// resetAllMocks no lo deshaga.
Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { value: () => null });

// cmdk desplaza el elemento seleccionado y la navegación sube al inicio; jsdom no lo implementa.
Element.prototype.scrollIntoView = () => {};
window.scrollTo = () => {};

afterEach(cleanup);
