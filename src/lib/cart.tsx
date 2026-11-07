import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getProductById } from "@/data/catalog";
import {
  addProductLine,
  addRequestLine,
  clampQty,
  removeLine,
  resolveLines,
  sanitizeLines,
  setLineQty,
  totalUnits,
  type CartLine,
  type ResolvedLine,
} from "./order";

/**
 * Each visitor's cart lives only in their own browser (localStorage). Nothing is
 * sent to a server or shared between visitors; the WhatsApp message is built
 * from this browser's cart at the moment of the click.
 */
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
  /** Always the latest cart, resolved against the catalogue (safe to call inside click handlers). */
  getCurrentResolved: () => ResolvedLine[];
  lastOrder: LastOrder | null;
  saveLastOrder: () => void;
  repeatLastOrder: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readLastOrder(): LastOrder | null {
  const lo = readJson(LAST_ORDER_KEY) as { at?: unknown; lines?: unknown } | null;
  if (!lo || typeof lo.at !== "string") return null;
  const lines = sanitizeLines(lo.lines);
  return lines.length ? { at: lo.at, lines } : null;
}

function newRequestId() {
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [lastOrder, setLastOrder] = useState<LastOrder | null>(null);
  const linesRef = useRef<CartLine[]>([]);
  linesRef.current = lines;
  /** Set when the change came from another tab, so we don't write it straight back. */
  const fromOtherTab = useRef(false);

  useEffect(() => {
    setLines(sanitizeLines(readJson(CART_KEY)));
    setLastOrder(readLastOrder());
    setReady(true);

    // Same visitor, several tabs: keep every tab on the same cart.
    const onStorage = (e: StorageEvent) => {
      if (e.storageArea !== window.localStorage) return;
      if (e.key === CART_KEY || e.key === null) {
        fromOtherTab.current = true;
        setLines(sanitizeLines(readJson(CART_KEY)));
      }
      if (e.key === LAST_ORDER_KEY || e.key === null) setLastOrder(readLastOrder());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable: cart still works for this visit */
    }
  }, [lines, ready]);

  const addProduct = useCallback((id: string, qty = 1) => {
    const name = getProductById(id)?.name;
    setLines((prev) => addProductLine(prev, id, qty, name));
  }, []);

  const addRequest = useCallback((label: string, qty = 1) => {
    setLines((prev) => addRequestLine(prev, label, qty, newRequestId));
  }, []);

  const setQty = useCallback((key: string, qty: number) => setLines((prev) => setLineQty(prev, key, qty)), []);
  const remove = useCallback((key: string) => setLines((prev) => removeLine(prev, key)), []);
  const clear = useCallback(() => setLines([]), []);

  const getCurrentResolved = useCallback(() => resolveLines(linesRef.current, getProductById), []);

  const saveLastOrder = useCallback(() => {
    const lo = { at: new Date().toISOString(), lines: linesRef.current };
    setLastOrder(lo);
    try {
      window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(lo));
    } catch {
      /* ignore */
    }
  }, []);

  const repeatLastOrder = useCallback(() => {
    if (!lastOrder) return;
    setLines((prev) => {
      let next = [...prev];
      for (const l of lastOrder.lines) {
        if (l.kind === "product") {
          if (!getProductById(l.id)) continue;
          next = addProductLine(next, l.id, l.qty, l.name);
        } else {
          next = addRequestLine(next, l.label, clampQty(l.qty), newRequestId);
        }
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
      getCurrentResolved,
      lastOrder,
      saveLastOrder,
      repeatLastOrder,
    }),
    [ready, lines, resolved, addProduct, addRequest, setQty, remove, clear, getCurrentResolved, lastOrder, saveLastOrder, repeatLastOrder],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
