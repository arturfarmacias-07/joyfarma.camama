import { describe, expect, it } from "vitest";
import { STORE } from "@/config/store";
import { searchProducts, searchCategories } from "@/lib/search";
import { buildOrderMessage, orderWhatsappLink, resolveLines, subtotal, type CartLine } from "@/lib/order";
import { formatKz, canAddToCart } from "@/lib/format";
import { parsePrice, validateImport } from "@/lib/csv-import";
import type { Product } from "@/lib/catalog-types";

const P = (over: Partial<Product>): Product => ({
  id: "x",
  slug: "x",
  name: "Produto",
  category: "higiene-e-beleza",
  published: true,
  ...over,
});

const catalog: Product[] = [
  P({ id: "a", slug: "a", name: "Gama Effaclar", brand: "La Roche-Posay", keywords: ["effaclar"] }),
  P({ id: "b", slug: "b", name: "Gama Toleriane", brand: "La Roche-Posay" }),
  P({ id: "c", slug: "c", name: "Creme Hidratante", brand: "Marca X", priceAoa: 4500 }),
];

describe("WhatsApp order", () => {
  it("uses the official Joyfarma number +244 939 22 03 82", () => {
    expect(STORE.whatsappNumber).toBe("244939220382");
    expect(orderWhatsappLink([])).toMatch(/^https:\/\/wa\.me\/244939220382\?text=/);
  });

  it("lists product names and quantities, and omits prices when none are confirmed", () => {
    const lines: CartLine[] = [{ kind: "product", id: "a", qty: 2 }];
    const msg = buildOrderMessage(resolveLines(lines, (id) => catalog.find((p) => p.id === id)));
    expect(msg).toContain("1. Gama Effaclar — La Roche-Posay");
    expect(msg).toContain("Quantidade: 2");
    expect(msg).not.toMatch(/Kz/);
    expect(msg).not.toMatch(/Subtotal/);
  });

  it("includes customer-written requests marked as such", () => {
    const lines: CartLine[] = [{ kind: "request", id: "r1", label: "Paracetamol 500 mg", qty: 1 }];
    const msg = buildOrderMessage(resolveLines(lines, () => undefined));
    expect(msg).toContain("Paracetamol 500 mg (pedido pelo nome)");
  });
});

describe("Subtotal", () => {
  const find = (id: string) => catalog.find((p) => p.id === id);
  it("never shows prices: the owner turned prices off, even for a product with a stored price", () => {
    expect(STORE.showPrices).toBe(false);
    expect(subtotal(resolveLines([{ kind: "product", id: "c", qty: 2 }], find))).toBeNull();
    const msg = buildOrderMessage(resolveLines([{ kind: "product", id: "c", qty: 2 }], find));
    expect(msg).not.toMatch(/Kz/);
    expect(
      subtotal(
        resolveLines(
          [
            { kind: "product", id: "c", qty: 1 },
            { kind: "product", id: "a", qty: 1 },
          ],
          find,
        ),
      ),
    ).toBeNull();
  });

  it("formats Kwanza amounts", () => {
    expect(formatKz(12500)).toBe("12 500 Kz");
    expect(formatKz(1250.5)).toBe("1 250,50 Kz");
  });
});

describe("Prescription medicines", () => {
  it("cannot be added freely to the cart under the default rule", () => {
    expect(STORE.prescriptionMode).toBe("consult-only");
    expect(canAddToCart({ prescription: true })).toBe(false);
    expect(canAddToCart({ prescription: false })).toBe(true);
  });
});

describe("Smart search", () => {
  it("finds products from 2–3 letters", () => {
    expect(searchProducts(catalog, "ef").map((h) => h.product.id)).toContain("a");
    expect(searchProducts(catalog, "tol")[0]?.product.id).toBe("b");
  });
  it("tolerates common typos", () => {
    expect(searchProducts(catalog, "efaclar")[0]?.product.id).toBe("a");
    expect(searchProducts(catalog, "tolerianne")[0]?.product.id).toBe("b");
  });
  it("searches by brand and ignores accents", () => {
    expect(searchProducts(catalog, "roche").length).toBe(2);
    expect(searchCategories("bebe")[0]?.slug).toBe("mama-e-bebe");
  });
  it("returns nothing for a single letter", () => {
    expect(searchProducts(catalog, "e")).toEqual([]);
  });
});

describe("Catalogue import", () => {
  const header = "sku;nome;marca;categoria;preco_aoa;publicado\n";
  it("rejects rows without name or with an unknown category", () => {
    const r = validateImport(header + ";;M;Higiene e beleza;;sim\nS2;Produto;M;Brinquedos;;sim\n");
    expect(r.products).toHaveLength(0);
    expect(r.skipped).toBe(2);
  });
  it("rejects duplicate SKUs and keeps the first", () => {
    const r = validateImport(header + "A1;Um;M;Medicamentos;;sim\nA1;Dois;M;Medicamentos;;sim\n");
    expect(r.products.map((p) => p.name)).toEqual(["Um"]);
    expect(r.issues.some((i) => i.message.includes("SKU duplicado"))).toBe(true);
  });
  it("preserves the SKU as the product id and leaves an empty price unset", () => {
    const r = validateImport(header + "JF-100;Produto;Marca;mamã e bebé;;sim\n");
    expect(r.products[0]?.id).toBe("jf-100");
    expect(r.products[0]?.category).toBe("mama-e-bebe");
    expect(r.products[0]?.priceAoa).toBeNull();
  });
  it("reads Angolan price formats", () => {
    expect(parsePrice("12.500")).toBe(12500);
    expect(parsePrice("12 500 Kz")).toBe(12500);
    expect(parsePrice("1.250,50")).toBe(1250.5);
    expect(parsePrice("abc")).toBe("invalid");
  });
});
