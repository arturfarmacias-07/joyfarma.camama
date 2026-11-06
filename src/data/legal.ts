export const LEGAL_PAGES = [
  { slug: "privacidade", title: "Política de privacidade" },
  { slug: "termos", title: "Termos de utilização" },
  { slug: "condicoes-de-encomenda", title: "Condições de encomenda" },
  { slug: "informacoes-legais", title: "Informações legais" },
] as const;

export function getLegalPage(slug: string) {
  return LEGAL_PAGES.find((p) => p.slug === slug);
}
