import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProductById } from "@/data/catalog";
import type { Product } from "@/lib/catalog-types";
import { MAX_FAVORITES, MAX_RECENT, pushRecent, sanitizeIds, toggleId } from "./shortlist";

/**
 * Favourites and recently viewed products. Like the cart, they live only in
 * this visitor's browser (no account, nothing sent to a server).
 */
const FAV_KEY = "joyfarma.favorites.v1";
const RECENT_KEY = "joyfarma.recent.v1";

interface PersonalContextValue {
  ready: boolean;
  favorites: Product[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => boolean;
  clearFavorites: () => void;
  recent: Product[];
  markViewed: (id: string) => void;
}

const PersonalContext = createContext<PersonalContextValue | null>(null);

function read(key: string, max: number) {
  try {
    const raw = window.localStorage.getItem(key);
    return sanitizeIds(raw ? JSON.parse(raw) : null, max);
  } catch {
    return [];
  }
}

function write(key: string, ids: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* storage unavailable: lists still work for this visit */
  }
}

function toProducts(ids: string[]) {
  return ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p));
}

export function PersonalProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [favIds, setFavIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    setFavIds(read(FAV_KEY, MAX_FAVORITES));
    setRecentIds(read(RECENT_KEY, MAX_RECENT));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.storageArea !== window.localStorage) return;
      if (e.key === FAV_KEY || e.key === null) setFavIds(read(FAV_KEY, MAX_FAVORITES));
      if (e.key === RECENT_KEY || e.key === null) setRecentIds(read(RECENT_KEY, MAX_RECENT));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    const current = read(FAV_KEY, MAX_FAVORITES);
    const next = toggleId(current, id);
    write(FAV_KEY, next);
    setFavIds(next);
    return next.includes(id);
  }, []);

  const clearFavorites = useCallback(() => {
    write(FAV_KEY, []);
    setFavIds([]);
  }, []);

  const markViewed = useCallback((id: string) => {
    const next = pushRecent(read(RECENT_KEY, MAX_RECENT), id);
    write(RECENT_KEY, next);
    setRecentIds(next);
  }, []);

  const value = useMemo<PersonalContextValue>(
    () => ({
      ready,
      favorites: toProducts(favIds),
      isFavorite: (id) => favIds.includes(id),
      toggleFavorite,
      clearFavorites,
      recent: toProducts(recentIds),
      markViewed,
    }),
    [ready, favIds, recentIds, toggleFavorite, clearFavorites, markViewed],
  );

  return <PersonalContext.Provider value={value}>{children}</PersonalContext.Provider>;
}

export function usePersonal() {
  const ctx = useContext(PersonalContext);
  if (!ctx) throw new Error("usePersonal must be used inside PersonalProvider");
  return ctx;
}
