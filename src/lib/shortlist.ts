/**
 * Pure helpers for the visitor's personal lists ("A minha lista" and
 * "Vistos recentemente"). Both are lists of product ids, newest first.
 */

export const MAX_FAVORITES = 60;
export const MAX_RECENT = 8;

/** Adds the id to the top of the list, or removes it if it is already there. */
export function toggleId(list: string[], id: string, max = MAX_FAVORITES): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  return [id, ...list].slice(0, max);
}

/** Moves (or adds) the id to the top, keeping at most `max` entries. */
export function pushRecent(list: string[], id: string, max = MAX_RECENT): string[] {
  if (list[0] === id) return list;
  return [id, ...list.filter((x) => x !== id)].slice(0, max);
}

/** Cleans data read back from storage: unique, non-empty, short strings only. */
export function sanitizeIds(raw: unknown, max: number): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const v of raw) {
    if (typeof v !== "string") continue;
    const id = v.trim();
    if (!id || id.length > 120 || out.includes(id)) continue;
    out.push(id);
    if (out.length >= max) break;
  }
  return out;
}
