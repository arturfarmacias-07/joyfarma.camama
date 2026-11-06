import type { CategorySlug } from "@/data/categories";

export type Availability = "disponivel" | "indisponivel" | "por-confirmar";

/**
 * One catalogue entry. Optional fields stay empty until the pharmacy
 * confirms them — the interface hides anything that is missing.
 */
export interface Product {
  /** Stable unique id (SKU when provided, otherwise a slug). */
  id: string;
  sku?: string | undefined;
  slug: string;
  name: string;
  brand?: string | undefined;
  category: CategorySlug;
  subcategory?: string | undefined;
  image?: string | undefined;
  /** Description approved by the pharmacy. */
  description?: string | undefined;
  /** Price in Kwanza (AOA). Null/undefined until confirmed. */
  priceAoa?: number | null | undefined;
  /** Only set when there is a real, updated stock source. */
  availability?: Availability | null | undefined;
  keywords?: string[] | undefined;
  /** Prescription-only medicine (behaviour set by STORE.prescriptionMode). */
  prescription?: boolean | undefined;
  /** Sale restriction or notice validated by the pharmacy. */
  saleNotice?: string | undefined;
  published: boolean;
  featured?: boolean | undefined;
}
