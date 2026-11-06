import { STORE, whatsappLink } from "@/config/store";
import type { Product } from "./catalog-types";
import { formatKz, visiblePrice } from "./format";

export type CartLine =
  | { kind: "product"; id: string; qty: number }
  | { kind: "request"; id: string; label: string; qty: number };

/** A cart line resolved against the catalogue. */
export interface ResolvedLine {
  key: string;
  kind: CartLine["kind"];
  name: string;
  brand?: string | undefined;
  qty: number;
  unitPrice: number | null;
  product?: Product | undefined;
}

export const MAX_QTY = 99;

export function clampQty(n: number) {
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.round(n)));
}

export function resolveLines(lines: CartLine[], find: (id: string) => Product | undefined): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const l of lines) {
    if (l.kind === "request") {
      out.push({ key: l.id, kind: "request", name: l.label, qty: l.qty, unitPrice: null });
      continue;
    }
    const p = find(l.id);
    if (!p) continue; // product removed from catalogue
    out.push({
      key: l.id,
      kind: "product",
      name: p.name,
      brand: p.brand,
      qty: l.qty,
      unitPrice: visiblePrice(p),
      product: p,
    });
  }
  return out;
}

/** Subtotal only when every line has a confirmed price; otherwise null. */
export function subtotal(lines: ResolvedLine[]): number | null {
  if (lines.length === 0) return null;
  let sum = 0;
  for (const l of lines) {
    if (l.unitPrice == null) return null;
    sum += l.unitPrice * l.qty;
  }
  return sum;
}

export function totalUnits(lines: { qty: number }[]) {
  return lines.reduce((n, l) => n + l.qty, 0);
}

export interface OrderContact {
  name?: string | undefined;
  notes?: string | undefined;
}

/** Structured WhatsApp message. Prices appear only when configured and confirmed. */
export function buildOrderMessage(lines: ResolvedLine[], contact: OrderContact = {}): string {
  const out: string[] = [`Olá, ${STORE.name}! Gostaria de preparar este pedido:`, ""];
  lines.forEach((l, i) => {
    const title = l.brand ? `${l.name} — ${l.brand}` : l.name;
    const tag = l.kind === "request" ? " (pedido pelo nome)" : "";
    out.push(`${i + 1}. ${title}${tag}`);
    out.push(`   Quantidade: ${l.qty}`);
    if (l.unitPrice != null) out.push(`   Preço indicado: ${formatKz(l.unitPrice)} / un.`);
    if (l.product?.prescription) out.push(`   Sujeito a receita médica`);
  });
  const sub = subtotal(lines);
  if (sub != null) {
    out.push("", `Subtotal indicado no site: ${formatKz(sub)}`);
  }
  const name = contact.name?.trim();
  const notes = contact.notes?.trim();
  if (name || notes) out.push("");
  if (name) out.push(`Nome: ${name}`);
  if (notes) out.push(`Observações: ${notes}`);
  out.push("", "Aguardo a confirmação da disponibilidade, do preço final e das condições. Obrigado!");
  return out.join("\n");
}

export function orderWhatsappLink(lines: ResolvedLine[], contact?: OrderContact) {
  return whatsappLink(buildOrderMessage(lines, contact));
}

export function productQuestionLink(p: Pick<Product, "name" | "brand">) {
  const title = p.brand ? `${p.name} (${p.brand})` : p.name;
  return whatsappLink(`Olá, ${STORE.name}! Gostaria de saber mais sobre: ${title}.`);
}
