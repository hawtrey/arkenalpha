const NUMBER = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatNumber = (value: number) => NUMBER.format(value);

export function formatPercent(value: number) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${NUMBER.format(Math.abs(value))} %`;
}

export function formatMoney(value: number, currency: "USD" | "EUR") {
  return `${NUMBER.format(value)} ${currency === "USD" ? "$" : "€"}`;
}

export const toneClass = (value: number) =>
  value > 0 ? "text-b-green" : value < 0 ? "text-b-red" : "text-dim";
