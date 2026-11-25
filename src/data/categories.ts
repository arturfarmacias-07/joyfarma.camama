export type CategorySlug =
  | "antidiabeticos"
  | "antitussicos"
  | "antibioticos"
  | "area-sexual"
  | "analgesicos"
  | "anti-inflamatorios"
  | "anticoncepcionais"
  | "suplementos"
  | "gastrite"
  | "dentarios"
  | "higiene-feminina"
  | "hipertensao"
  | "leite-infantil"
  | "pomadas"
  | "vitaminas"
  // Legacy catalogue values retained so existing product records remain type-compatible.
  | "medicamentos"
  | "vitaminas-e-bem-estar"
  | "higiene-e-beleza"
  | "mama-e-bebe"
  | "acessorios-de-saude";

export type CategoryIcon =
  | "activity" | "wind" | "shield-check" | "heart" | "bandage"
  | "flame" | "calendar-heart" | "dumbbell" | "cup-soda"
  | "smile" | "flower-2" | "heart-pulse" | "milk" | "hand" | "apple";

export interface Category {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  icon: CategoryIcon;
  keywords: string[];
  subcategories: { slug: string; name: string }[];
}

export const CATEGORIES: Category[] = [
  {
    slug: "antidiabeticos",
    name: "Antidiabéticos",
    short: "Antidiabéticos",
    description: "Produtos e medicamentos utilizados no controlo da diabetes.",
    icon: "activity",
    keywords: ["diabetes", "glicemia", "glicose", "insulina", "antidiabetico"],
    subcategories: [],
  },
  {
    slug: "antitussicos",
    name: "Antitússicos",
    short: "Antitússicos",
    description: "Produtos destinados ao alívio da tosse seca e irritativa.",
    icon: "wind",
    keywords: ["tosse", "antitussico", "xarope para tosse", "tosse seca"],
    subcategories: [],
  },
  {
    slug: "antibioticos",
    name: "Antibióticos",
    short: "Antibióticos",
    description: "Medicamentos antibióticos. A utilização depende de avaliação e receita quando exigida.",
    icon: "shield-check",
    keywords: ["antibiotico", "infeccao", "bacterias"],
    subcategories: [],
  },
  {
    slug: "area-sexual",
    name: "Área Sexual",
    short: "Área Sexual",
    description: "Produtos de saúde e bem-estar sexual.",
    icon: "heart",
    keywords: ["sexual", "saude sexual", "bem-estar sexual", "preservativo", "lubrificante"],
    subcategories: [],
  },
  {
    slug: "analgesicos",
    name: "Analgésicos",
    short: "Analgésicos",
    description: "Produtos utilizados para aliviar dores, conforme indicação adequada.",
    icon: "bandage",
    keywords: ["dor", "analgesico", "dor de cabeca", "febre"],
    subcategories: [],
  },
  {
    slug: "anti-inflamatorios",
    name: "Anti-inflamatórios",
    short: "Anti-inflamatórios",
    description: "Medicamentos utilizados no tratamento da inflamação, com orientação adequada.",
    icon: "flame",
    keywords: ["inflamacao", "anti-inflamatorio", "diclofenac"],
    subcategories: [],
  },
  {
    slug: "anticoncepcionais",
    name: "Anticoncepcionais",
    short: "Anticoncepcionais",
    description: "Métodos e produtos de contraceção e planeamento familiar.",
    icon: "calendar-heart",
    keywords: ["anticoncepcional", "contracepcao", "planeamento familiar", "pilula"],
    subcategories: [],
  },
  {
    slug: "suplementos",
    name: "Suplementos",
    short: "Suplementos",
    description: "Suplementos nutricionais e desportivos.",
    icon: "dumbbell",
    keywords: ["suplemento", "creatina", "proteina", "massa muscular", "aminoacidos"],
    subcategories: [],
  },
  {
    slug: "gastrite",
    name: "Gastrite",
    short: "Gastrite",
    description: "Produtos para desconforto gástrico, acidez e digestão.",
    icon: "cup-soda",
    keywords: ["gastrite", "acidez", "azia", "antiacido", "refluxo", "estomago"],
    subcategories: [],
  },
  {
    slug: "dentarios",
    name: "Dentários",
    short: "Dentários",
    description: "Produtos de higiene oral e cuidados dentários.",
    icon: "smile",
    keywords: ["dentes", "dentario", "higiene oral", "pasta dentifrica", "escova"],
    subcategories: [],
  },
  {
    slug: "higiene-feminina",
    name: "Higiene Feminina",
    short: "Higiene Feminina",
    description: "Produtos de higiene íntima e cuidados femininos.",
    icon: "flower-2",
    keywords: ["higiene feminina", "higiene intima", "pensos", "absorventes"],
    subcategories: [],
  },
  {
    slug: "hipertensao",
    name: "Hipertensão",
    short: "Hipertensão",
    description: "Produtos e medicamentos relacionados com a pressão arterial.",
    icon: "heart-pulse",
    keywords: ["hipertensao", "pressao arterial", "tensao", "anti-hipertensor"],
    subcategories: [],
  },
  {
    slug: "leite-infantil",
    name: "Leite Infantil",
    short: "Leite Infantil",
    description: "Leites e fórmulas infantis, organizados por fase quando essa informação estiver confirmada.",
    icon: "milk",
    keywords: ["leite infantil", "formula infantil", "leite bebe", "lactente"],
    subcategories: [],
  },
  {
    slug: "pomadas",
    name: "Pomadas",
    short: "Pomadas",
    description: "Pomadas e cremes de aplicação tópica.",
    icon: "hand",
    keywords: ["pomada", "creme topico", "gel topico", "balsamo"],
    subcategories: [],
  },
  {
    slug: "vitaminas",
    name: "Vitaminas",
    short: "Vitaminas",
    description: "Vitaminas e multivitamínicos para diferentes necessidades.",
    icon: "apple",
    keywords: ["vitamina", "multivitaminico", "vitamina c", "vitamina d"],
    subcategories: [],
  },
];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function isCategorySlug(slug: string): slug is CategorySlug {
  return CATEGORIES.some((category) => category.slug === slug);
}
