import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProductById } from "@/data/catalog";
import { clampQty, resolveLines, totalUnits, type CartLine, type ResolvedLine } from "./order";

const CART_KEY = "joyfarma.cart.v1";
const LAST_ORDER_KEY = "joyfarma.lastOrder.v1";

export interface LastOrder {
  at: string;
  lines: CartLine[];
}

interface CartContextValue {
  ready: boolean;
  lines: CartLine[];
  resolved: ResolvedLine[];
  count: number;
  addProduct: (id: string, qty?: number) => void;
  addRequest: (label: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  qtyOf: (id: string) => number;
  lastOrder: LastOrder | null;
  saveLastOrder: () => void;
  repeatLastOrder: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function isLine(x: unknown): x is CartLine {
  if (!x || typeof x !== "object") return false;
  const l = x as { kind?: unknown; label?: unknown; id?: unknown; qty?: unknown };
  return (
    (l.kind === "product" || (l.kind === "request" && typeof l.label === "string")) &&
    typeof l.id === "string" &&
    typeof l.qty === "number"
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [lastOrder, setLastOrder] = useState<LastOrder | null>(null);

  useEffect(() => {
    const stored = readJson<unknown[]>(CART_KEY, []);
    setLines(Array.isArray(stored) ? stored.filter(isLine) : []);
    const lo = readJson<LastOrder | null>(LAST_ORDER_KEY, null);
    setLastOrder(lo && Array.isArray(lo.lines) ? { at: lo.at, lines: lo.lines.filter(isLine) } : null);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable: cart still works for this visit */
    }
  }, [lines, ready]);

  const addProduct = useCallback((id: string, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.kind === "product" && l.id === id);
      if (found) return prev.map((l) => (l === found ? { ...l, qty: clampQty(l.qty + qty) } : l));
      return [...prev, { kind: "product", id, qty: clampQty(qty) }];
    });
  }, []);

  const addRequest = useCallback((label: string, qty = 1) => {
    const clean = label.trim().replace(/\s+/g, " ").slice(0, 120);
    if (!clean) return;
    setLines((prev) => {
      const found = prev.find((l) => l.kind === "request" && l.label.toLowerCase() === clean.toLowerCase());
      if (found) return prev.map((l) => (l === found ? { ...l, qty: clampQty(l.qty + qty) } : l));
      return [...prev, { kind: "request", id: `req-${Date.now().toString(36)}`, label: clean, qty: clampQty(qty) }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => prev.map((l) => (l.id === key ? { ...l, qty: clampQty(qty) } : l)));
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.id !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const saveLastOrder = useCallback(() => {
    const lo = { at: new Date().toISOString(), lines };
    setLastOrder(lo);
    try {
      window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(lo));
    } catch {
      /* ignore */
    }
  }, [lines]);

  const repeatLastOrder = useCallback(() => {
    if (!lastOrder) return;
    setLines((prev) => {
      let next = [...prev];
      for (const l of lastOrder.lines) {
        if (l.kind === "product" && !getProductById(l.id)) continue;
        const match = next.find((n) =>
          n.kind === "product" && l.kind === "product"
            ? n.id === l.id
            : n.kind === "request" && l.kind === "request" && n.label === l.label,
        );
        if (match) next = next.map((n) => (n === match ? { ...n, qty: clampQty(n.qty + l.qty) } : n));
        else next.push({ ...l });
      }
      return next;
    });
  }, [lastOrder]);

  const resolved = useMemo(() => resolveLines(lines, getProductById), [lines]);

  const value = useMemo<CartContextValue>(
    () => ({
      ready,
      lines,
      resolved,
      count: totalUnits(resolved),
      addProduct,
      addRequest,
      setQty,
      remove,
      clear,
      qtyOf: (id) => lines.find((l) => l.id === id)?.qty ?? 0,
      lastOrder,
      saveLastOrder,
      repeatLastOrder,
    }),
    [ready, lines, resolved, addProduct, addRequest, setQty, remove, clear, lastOrder, saveLastOrder, repeatLastOrder],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
