import type { Product } from "@/lib/catalog-types";
import { STORE } from "@/config/store";
import imported from "./catalogo-importado.json";

/**
 * The catalogue comes only from the validated import file.
 * Older seed entries were removed at the owner's request.
 */
function mergeCatalog(): Product[] {
  const byId = new Map<string, Product>();
  for (const p of imported as Product[]) byId.set(p.id, p);
  return [...byId.values()];
}

const ALL = mergeCatalog();

/** Products visible to customers, honouring publication and prescription rules. */
export const PRODUCTS: Product[] = ALL.filter(
  (p) => p.published && !(p.prescription && STORE.prescriptionMode === "hidden"),
);

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function productsByCategory(slug: string) {
  return PRODUCTS.filter((p) => p.category === slug);
}

export function featuredProducts(limit = 8) {
  return PRODUCTS.filter((p) => p.featured).slice(0, limit);
}

export function relatedProducts(product: Product, limit = 4) {
  return PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, limit);
}
