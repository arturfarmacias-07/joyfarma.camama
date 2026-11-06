import { STORE } from "@/config/store";
import type { Product } from "./catalog-types";

/** Format a Kwanza amount, e.g. 12500 -> "12 500 Kz". Deterministic on server and client. */
export function formatKz(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const [int, dec] = rounded.toFixed(2).split(".");
  const grouped = (int ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return dec === "00" ? `${grouped} Kz` : `${grouped},${dec} Kz`;
}

/** A price is shown only when prices are enabled and this product has a confirmed one. */
export function visiblePrice(p: Pick<Product, "priceAoa">): number | null {
  if (!STORE.showPrices) return null;
  return typeof p.priceAoa === "number" && p.priceAoa > 0 ? p.priceAoa : null;
}

export function visibleAvailability(p: Pick<Product, "availability">) {
  if (!STORE.showAvailability) return null;
  return p.availability ?? null;
}

export const AVAILABILITY_LABEL = {
  disponivel: "Disponível",
  indisponivel: "Indisponível de momento",
  "por-confirmar": "Disponibilidade a confirmar",
} as const;

/** Whether a product can go straight into the cart. */
export function canAddToCart(p: Pick<Product, "prescription" | "availability">) {
  if (p.availability === "indisponivel" && STORE.showAvailability) return false;
  if (p.prescription && STORE.prescriptionMode !== "cart-with-notice") return false;
  return true;
}
