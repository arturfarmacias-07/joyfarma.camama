import type { Product } from "@/lib/catalog-types";
import { STORE } from "@/config/store";
import effaclarImg from "@/assets/joy/joyfarma-effaclar.jpg.asset.json";
import tolerianeImg from "@/assets/joy/joyfarma-skincare.jpg.asset.json";
import imported from "./catalogo-importado.json";

/**
 * Entries confirmed on the official Joyfarma site (product ranges the
 * pharmacy presents publicly). No price or stock is set: both are confirmed
 * by the team on WhatsApp.
 */
const OFFICIAL_SITE_ENTRIES: Product[] = [
  {
    id: "lrp-effaclar",
    slug: "la-roche-posay-effaclar",
    name: "Gama Effaclar",
    brand: "La Roche-Posay",
    category: "higiene-e-beleza",
    image: effaclarImg.url,
    description:
      "Dermocosméticos La Roche-Posay da gama Effaclar, disponíveis na Joyfarma com aconselhamento farmacêutico. Indique-nos o produto da gama que procura e a nossa equipa confirma consigo.",
    keywords: ["effaclar", "la roche posay", "dermocosmetica", "pele", "rosto"],
    published: true,
    featured: true,
  },
  {
    id: "lrp-toleriane",
    slug: "la-roche-posay-toleriane",
    name: "Gama Toleriane",
    brand: "La Roche-Posay",
    category: "higiene-e-beleza",
    image: tolerianeImg.url,
    description:
      "Dermocosméticos La Roche-Posay da gama Toleriane, disponíveis na Joyfarma com aconselhamento farmacêutico. Indique-nos o produto da gama que procura e a nossa equipa confirma consigo.",
    keywords: ["toleriane", "la roche posay", "dermocosmetica", "pele", "rosto", "creme"],
    published: true,
    featured: true,
  },
];

function mergeCatalog(): Product[] {
  const byId = new Map<string, Product>();
  for (const p of OFFICIAL_SITE_ENTRIES) byId.set(p.id, p);
  // Imported entries (from the catalogue import tool) win over seeds with the same id.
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
