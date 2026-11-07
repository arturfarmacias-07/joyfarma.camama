import { STORE, whatsappLink } from "@/config/store";
import type { Product } from "./catalog-types";
import { formatKz, visiblePrice } from "./format";

export type CartLine =
  /** `name` is a snapshot of the displayed name; the catalogue name wins when the product still exists. */
  | { kind: "product"; id: string; qty: number; name?: string | undefined }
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
  if (typeof n !== "number" || !Number.isFinite(n)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.round(n)));
}

/**
 * Reads a quantity typed by the customer. Returns null for anything that is not
 * a whole positive number (empty, 0, negative, decimals, letters).
 */
export function parseQtyInput(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  if (n < 1) return null;
  return Math.min(MAX_QTY, n);
}

/* ---------- Pure cart operations (one visitor's cart, never shared) ---------- */

/** Adding the same product again increases its quantity instead of duplicating the line. */
export function addProductLine(lines: CartLine[], id: string, qty = 1, name?: string): CartLine[] {
  const found = lines.find((l) => l.kind === "product" && l.id === id);
  if (found) {
    return lines.map((l) => (l === found ? { ...l, qty: clampQty(l.qty + clampQty(qty)), ...(name ? { name } : {}) } : l));
  }
  return [...lines, { kind: "product", id, qty: clampQty(qty), ...(name ? { name } : {}) }];
}

export function cleanRequestLabel(label: string) {
  return label.trim().replace(/\s+/g, " ").slice(0, 120);
}

/** A product requested by name; the same name (ignoring case) is merged. */
export function addRequestLine(lines: CartLine[], label: string, qty: number, makeId: () => string): CartLine[] {
  const clean = cleanRequestLabel(label);
  if (!clean) return lines;
  const found = lines.find((l) => l.kind === "request" && l.label.toLowerCase() === clean.toLowerCase());
  if (found) return lines.map((l) => (l === found ? { ...l, qty: clampQty(l.qty + clampQty(qty)) } : l));
  return [...lines, { kind: "request", id: makeId(), label: clean, qty: clampQty(qty) }];
}

export function setLineQty(lines: CartLine[], key: string, qty: number): CartLine[] {
  return lines.map((l) => (l.id === key ? { ...l, qty: clampQty(qty) } : l));
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.id !== key);
}

/** Validates data read back from browser storage; anything malformed is dropped. */
export function sanitizeLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out: CartLine[] = [];
  const seen = new Set<string>();
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const { id, qty, kind, name, label } = x as { id?: unknown; qty?: unknown; kind?: unknown; name?: unknown; label?: unknown };
    if (typeof id !== "string" || !id || seen.has(id)) continue;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty < 1) continue;
    if (kind === "product") {
      out.push({ kind: "product", id, qty: clampQty(qty), ...(typeof name === "string" ? { name } : {}) });
    } else if (kind === "request" && typeof label === "string" && cleanRequestLabel(label)) {
      out.push({ kind: "request", id, label: cleanRequestLabel(label), qty: clampQty(qty) });
    } else continue;
    seen.add(id);
  }
  return out;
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
