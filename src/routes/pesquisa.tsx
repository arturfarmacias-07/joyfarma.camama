import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, SearchX } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { searchCategories, searchProducts, normalize } from "@/lib/search";
import { whatsappLink } from "@/config/store";
import { PageIntro } from "@/components/store/PageIntro";
import { SearchBox } from "@/components/store/SearchBox";
import { ProductListing } from "@/components/store/ProductListing";
import { EmptyState } from "@/components/store/EmptyState";
import { QuickRequest } from "@/components/store/QuickRequest";
import { CategoryTiles } from "@/components/store/CategoryTiles";
import { CategoryIcon } from "@/components/store/CategoryIcon";

export const Route = createFileRoute("/pesquisa")({
  validateSearch: (s: Record<string, unknown>): { q: string } => ({
    q: typeof s["q"] === "string" ? s["q"].slice(0, 120) : "",
  }),
  head: () => ({
    meta: [
      { title: "Pesquisar produtos | Joyfarma" },
      { name: "description", content: "Pesquise produtos, marcas e categorias na loja online da Joyfarma." },
      { property: "og:title", content: "Pesquisar produtos | Joyfarma" },
      { property: "og:description", content: "Encontre o que precisa na Joyfarma e peça pelo WhatsApp." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const term = q.trim();
  const valid = normalize(term).length >= 2;
  const products = useMemo(() => (valid ? searchProducts(PRODUCTS, term).map((h) => h.product) : []), [term, valid]);
  const cats = useMemo(() => (valid ? searchCategories(term) : []), [term, valid]);

  if (!valid) {
    return (
      <>
        <PageIntro crumbs={[{ label: "Pesquisa" }]} title="Pesquisar" description="Escreva pelo menos 2 letras: nome, marca ou categoria." />
        <div className="container-page mt-5 space-y-8">
          <div className="md:hidden">
            <SearchBox autoFocus />
          </div>
          <CategoryTiles />
        </div>
      </>
    );
  }

  return (
    <>
      <PageIntro crumbs={[{ label: "Pesquisa" }]} title={`Resultados para «${term}»`} />
      <div className="container-page mt-5 md:mt-7">
        {cats.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {cats.map((c) => (
              <Link
                key={c.slug}
                to="/categoria/$slug"
                params={{ slug: c.slug }}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary-soft px-4 text-sm font-semibold text-primary hover:bg-secondary"
              >
                <CategoryIcon name={c.icon} className="h-4 w-4" />
                Ver {c.name}
              </Link>
            ))}
          </div>
        )}
        <ProductListing
          products={products}
          ranked
          showCategoryFilter
          empty={
            <EmptyState
              icon={<SearchX className="h-7 w-7" aria-hidden />}
              title="Ainda não temos este produto publicado"
              description="Verifique a ortografia ou tente outro nome. Também pode juntar este produto ao pedido — a equipa confirma se está disponível."
            >
              <div className="mx-auto max-w-xl text-left">
                <QuickRequest key={term} compact defaultValue={term} className="border-0 bg-transparent p-0 md:p-0" />
              </div>
              <a
                href={whatsappLink(`Olá, Joyfarma! Procuro: ${term}. Têm disponível?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Perguntar no WhatsApp
              </a>
            </EmptyState>
          }
        />
        {products.length === 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-semibold">Explorar categorias</h2>
            <CategoryTiles />
          </section>
        )}
      </div>
    </>
  );
}
