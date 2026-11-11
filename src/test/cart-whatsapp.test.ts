import { describe, expect, it } from "vitest";
import {
  addProductLine,
  addRequestLine,
  buildOrderMessage,
  orderWhatsappLink,
  parseQtyInput,
  removeLine,
  resolveLines,
  sanitizeLines,
  setLineQty,
  type CartLine,
} from "@/lib/order";
import type { Product } from "@/lib/catalog-types";

/** Test fixtures only — not real catalogue entries. */
const P = (id: string, name: string): Product => ({ id, slug: id, name, category: "medicamentos", published: true });
const catalog: Product[] = [
  P("paracetamol", "Paracetamol 500 mg"),
  P("vitamina-c", "Vitamina C 1000 mg"),
  P("ibuprofeno", "Ibuprofeno 400 mg"),
  P("suplemento", "Suplemento Ómega-3 & Magnésio"),
  ...Array.from({ length: 10 }, (_, i) => P(`p${i + 1}`, `Produto de teste nº ${i + 1}`)),
];
const find = (id: string) => catalog.find((p) => p.id === id);
const message = (lines: CartLine[]) => buildOrderMessage(resolveLines(lines, find));
const decodedLink = (lines: CartLine[]) => {
  const url = new URL(orderWhatsappLink(resolveLines(lines, find)));
  return { url, text: url.searchParams.get("text") ?? "" };
};
let n = 0;
const id = () => `req-${++n}`;

describe("Cart isolated per visitor (A, B, C)", () => {
  // Two visitors = two independent carts; nothing is shared between them.
  let cartA: CartLine[] = [];
  cartA = addProductLine(cartA, "paracetamol", 10);
  cartA = addProductLine(cartA, "vitamina-c", 5);
  let cartB: CartLine[] = [];
  cartB = addProductLine(cartB, "ibuprofeno", 3);
  cartB = addProductLine(cartB, "suplemento", 8);

  it("A: visitor A's message has only Paracetamol ×10 and Vitamina C ×5", () => {
    const msg = message(cartA);
    expect(msg).toBe("Olá Joyfarma, quero:\n- 10 unidades de Paracetamol 500 mg\n- 5 unidades de Vitamina C 1000 mg");
    expect(msg).not.toMatch(/Ibuprofeno|Suplemento/);
  });

  it("B: visitor B's message has only Ibuprofeno ×3 and Suplemento ×8", () => {
    const msg = message(cartB);
    expect(msg).toContain("- 3 unidades de Ibuprofeno 400 mg");
    expect(msg).toContain("- 8 unidades de Suplemento Ómega-3 & Magnésio");
    expect(msg).not.toMatch(/Paracetamol|Vitamina/);
  });

  it("C: changing one visitor's cart never changes the other's", () => {
    const before = message(cartB);
    cartA = addProductLine(cartA, "paracetamol", 2);
    expect(message(cartB)).toBe(before);
    expect(cartA.find((l) => l.id === "paracetamol")?.qty).toBe(12);
  });
});

describe("Products and quantities", () => {
  it("D: 10 different products all appear with the right quantities", () => {
    let cart: CartLine[] = [];
    for (let i = 1; i <= 10; i++) cart = addProductLine(cart, `p${i}`, i);
    const msg = message(cart);
    for (let i = 1; i <= 10; i++) {
      expect(msg).toContain(`- ${i} ${i === 1 ? "unidade" : "unidades"} de Produto de teste nº ${i}`);
    }
    expect(msg.split("\n").filter((l) => l.startsWith("- "))).toHaveLength(10);
  });

  it("adding the same product again updates its quantity instead of duplicating it", () => {
    let cart = addProductLine([], "paracetamol", 2);
    cart = addProductLine(cart, "paracetamol", 3);
    expect(cart).toHaveLength(1);
    expect(cart[0]?.qty).toBe(5);
  });

  it("E: changed quantities and removed products are reflected in the message", () => {
    let cart = addProductLine([], "paracetamol", 1);
    cart = addProductLine(cart, "vitamina-c", 1);
    cart = setLineQty(cart, "paracetamol", 7);
    cart = removeLine(cart, "vitamina-c");
    const msg = message(cart);
    expect(msg).toBe("Olá Joyfarma, quero 7 unidades de Paracetamol 500 mg.");
    expect(msg).not.toContain("Vitamina C");
  });

  it("rejects zero, negative, decimal and non-numeric quantities", () => {
    expect(parseQtyInput("10")).toBe(10);
    expect(parseQtyInput("0")).toBeNull();
    expect(parseQtyInput("-3")).toBeNull();
    expect(parseQtyInput("2.5")).toBeNull();
    expect(parseQtyInput("abc")).toBeNull();
    expect(parseQtyInput("")).toBeNull();
    expect(setLineQty(addProductLine([], "paracetamol", 1), "paracetamol", 0)[0]?.qty).toBe(1);
    expect(addProductLine([], "paracetamol", Number.NaN)[0]?.qty).toBe(1);
  });

  it("products requested by name keep their quantity and merge when repeated", () => {
    let cart = addRequestLine([], "  Xarope  para a tosse ", 2, id);
    cart = addRequestLine(cart, "xarope para a tosse", 1, id);
    expect(cart).toHaveLength(1);
    expect(message(cart)).toBe("Olá Joyfarma, quero 3 unidades de Xarope para a tosse.");
  });
});

describe("Persistence and empty cart", () => {
  it("F: a cart saved in the browser reads back identically after a reload", () => {
    const cart = addProductLine(addProductLine([], "paracetamol", 10), "vitamina-c", 5);
    expect(sanitizeLines(JSON.parse(JSON.stringify(cart)))).toEqual(cart);
  });

  it("F: corrupted stored data is discarded instead of breaking the cart", () => {
    expect(sanitizeLines("oops")).toEqual([]);
    expect(sanitizeLines([{ kind: "product", id: "x", qty: -1 }, { foo: 1 }, null])).toEqual([]);
  });

  it("G: an empty cart produces no order lines", () => {
    expect(resolveLines([], find)).toEqual([]);
    expect(message([])).not.toMatch(/unidade/);
  });
});

describe("H: WhatsApp link encoding", () => {
  it("goes to the official number and keeps accents, symbols, spaces and line breaks", () => {
    const cart = addProductLine(addProductLine([], "suplemento", 8), "paracetamol", 10);
    const { url, text } = decodedLink(cart);
    expect(url.origin + url.pathname).toBe("https://wa.me/244939220382");
    expect(text).toBe(message(cart));
    expect(text).toContain("Suplemento Ómega-3 & Magnésio");
    expect(text.split("\n")).toHaveLength(3);
    // Raw link must not contain unencoded spaces, line breaks or "&" inside the text.
    const raw = orderWhatsappLink(resolveLines(cart, find));
    expect(raw).not.toMatch(/[\s]/);
    expect(raw.split("&")).toHaveLength(1);
  });
});

describe("Owner message format", () => {
  it("a single product reads 'Olá Joyfarma, quero 1 unidade de <produto>.'", () => {
    expect(message(addProductLine([], "paracetamol", 1))).toBe("Olá Joyfarma, quero 1 unidade de Paracetamol 500 mg.");
  });
  it("uses 'unidades' for quantities above 1", () => {
    expect(message(addProductLine([], "paracetamol", 2))).toBe("Olá Joyfarma, quero 2 unidades de Paracetamol 500 mg.");
  });
});
