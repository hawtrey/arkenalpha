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

// jsdom no dibuja canvas: el fondo animado del registro queda sin contexto.
vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

// cmdk desplaza el elemento seleccionado; jsdom no lo implementa.
Element.prototype.scrollIntoView = () => {};

afterEach(cleanup);
