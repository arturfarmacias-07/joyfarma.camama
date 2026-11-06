import { CATEGORIES, getCategory, type Category } from "@/data/categories";
import type { Product } from "./catalog-types";

/** Lowercase, strip accents and punctuation. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokens(text: string): string[] {
  return normalize(text).split(" ").filter(Boolean);
}

/** Optimal string alignment distance (Levenshtein + adjacent swaps), capped. */
export function editDistance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const w = b.length + 1;
  const d = new Array<number>((a.length + 1) * w).fill(0);
  const at = (i: number, j: number) => d[i * w + j] ?? 0;
  for (let i = 0; i <= a.length; i++) d[i * w] = i;
  for (let j = 0; j <= b.length; j++) d[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, at(i - 2, j - 2) + 1);
      }
      d[i * w + j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return at(a.length, b.length);
}

function allowedTypos(len: number) {
  if (len >= 8) return 2;
  if (len >= 4) return 1;
  return 0;
}

/** Score one query token against a list of target tokens. 0 = no match. */
function tokenScore(q: string, targets: string[]): number {
  let best = 0;
  const typos = allowedTypos(q.length);
  for (const t of targets) {
    if (t === q) return 10;
    if (t.startsWith(q)) best = Math.max(best, 8);
    else if (q.length >= 3 && t.includes(q)) best = Math.max(best, 5);
    else if (typos > 0) {
      // Compare against the full word and against its prefixes around the typed length (partial typing).
      let dist = editDistance(q, t, typos);
      for (let len = q.length - 1; len <= q.length + 1 && dist > typos; len++) {
        if (len > 0 && len < t.length) dist = Math.min(dist, editDistance(q, t.slice(0, len), typos));
      }
      if (dist <= typos) best = Math.max(best, 3);
    }
  }
  return best;
}

function productFields(p: Product) {
  const cat = getCategory(p.category);
  return {
    name: tokens(p.name),
    other: [
      ...tokens(p.brand ?? ""),
      ...tokens(cat?.name ?? ""),
      ...tokens(p.subcategory ?? ""),
      ...tokens(p.sku ?? ""),
      ...(p.keywords ?? []).flatMap(tokens),
    ],
  };
}

export interface ProductHit {
  product: Product;
  score: number;
}

/** Search products by name, brand, category, SKU and keywords. Tolerates partial words and typos. */
export function searchProducts(products: Product[], query: string): ProductHit[] {
  const q = tokens(query);
  if (q.length === 0 || normalize(query).length < 2) return [];
  const hits: ProductHit[] = [];
  for (const product of products) {
    const f = productFields(product);
    let total = 0;
    let ok = true;
    for (const token of q) {
      const inName = tokenScore(token, f.name);
      const inOther = tokenScore(token, f.other);
      const s = Math.max(inName * 1.5, inOther);
      if (s === 0) {
        ok = false;
        break;
      }
      total += s;
    }
    if (ok) hits.push({ product, score: total });
  }
  return hits.sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name, "pt"));
}

/** Categories whose name or generic keywords match the query. */
export function searchCategories(query: string): Category[] {
  const q = tokens(query);
  if (q.length === 0 || normalize(query).length < 2) return [];
  return CATEGORIES.map((c) => {
    const targets = [...tokens(c.name), ...c.keywords.flatMap(tokens)];
    let total = 0;
    for (const token of q) {
      const s = tokenScore(token, targets);
      if (s === 0) return { c, total: 0 };
      total += s;
    }
    return { c, total };
  })
    .filter((x) => x.total > 0)
    .sort((a, b) => b.total - a.total)
    .map((x) => x.c);
}
