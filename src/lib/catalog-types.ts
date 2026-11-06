import type { CategorySlug } from "@/data/categories";

export type Availability = "disponivel" | "indisponivel" | "por-confirmar";

/**
 * One catalogue entry. Optional fields stay empty until the pharmacy
 * confirms them — the interface hides anything that is missing.
 */
export interface Product {
  /** Stable unique id (SKU when provided, otherwise a slug). */
  id: string;
  sku?: string;
  slug: string;
  name: string;
  brand?: string;
  category: CategorySlug;
  subcategory?: string;
  image?: string;
  /** Description approved by the pharmacy. */
  description?: string;
  /** Price in Kwanza (AOA). Null/undefined until confirmed. */
  priceAoa?: number | null;
  /** Only set when there is a real, updated stock source. */
  availability?: Availability | null;
  keywords?: string[];
  /** Prescription-only medicine (behaviour set by STORE.prescriptionMode). */
  prescription?: boolean;
  /** Sale restriction or notice validated by the pharmacy. */
  saleNotice?: string;
  published: boolean;
  featured?: boolean;
}
