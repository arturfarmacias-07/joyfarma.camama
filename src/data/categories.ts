export type CategorySlug =
  | "medicamentos"
  | "vitaminas-e-bem-estar"
  | "higiene-e-beleza"
  | "mama-e-bebe"
  | "acessorios-de-saude";

export type CategoryIcon = "pill" | "leaf" | "sparkles" | "baby" | "stethoscope";

export interface Category {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  icon: CategoryIcon;
  /** Search helpers (generic terms only — never product claims). */
  keywords: string[];
  /** Ready for future subcategories; empty until validated. */
  subcategories: { slug: string; name: string }[];
}

export const CATEGORIES: Category[] = [
  {
    slug: "medicamentos",
    name: "Medicamentos",
    short: "Medicamentos",
    description: "Medicamentos de venda livre e informação sobre medicamentos sujeitos a receita.",
    icon: "pill",
    keywords: ["medicamento", "remedio", "comprimido", "xarope", "pomada", "gotas", "capsula", "farmaco"],
    subcategories: [],
  },
  {
    slug: "vitaminas-e-bem-estar",
    name: "Vitaminas e bem-estar",
    short: "Vitaminas",
    description: "Vitaminas, suplementos e produtos para o seu dia a dia.",
    icon: "leaf",
    keywords: ["vitamina", "suplemento", "multivitaminico", "omega", "magnesio", "ferro", "proteina", "bem-estar"],
    subcategories: [],
  },
  {
    slug: "higiene-e-beleza",
    name: "Higiene e beleza",
    short: "Higiene e beleza",
    description: "Dermocosmética, cuidados de pele e higiene pessoal.",
    icon: "sparkles",
    keywords: ["pele", "creme", "dermocosmetica", "protetor solar", "champo", "gel", "higiene", "beleza", "rosto"],
    subcategories: [],
  },
  {
    slug: "mama-e-bebe",
    name: "Mamã e bebé",
    short: "Mamã e bebé",
    description: "Cuidados para o bebé e para a mamã, em todas as fases.",
    icon: "baby",
    keywords: ["bebe", "mama", "fralda", "leite", "biberao", "chupeta", "toalhitas", "gravidez", "infantil"],
    subcategories: [],
  },
  {
    slug: "acessorios-de-saude",
    name: "Acessórios de saúde",
    short: "Acessórios",
    description: "Equipamentos e acessórios para cuidar da saúde em casa.",
    icon: "stethoscope",
    keywords: ["termometro", "tensiometro", "mascara", "luvas", "glicemia", "penso", "ligadura", "acessorio", "aparelho"],
    subcategories: [],
  },
];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function isCategorySlug(slug: string): slug is CategorySlug {
  return CATEGORIES.some((c) => c.slug === slug);
}
