import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { getCategory } from "@/data/categories";
import { productsByCategory } from "@/data/catalog";
import { whatsappLink } from "@/config/store";
import { PageIntro } from "@/components/store/PageIntro";
import { ProductListing } from "@/components/store/ProductListing";
import { EmptyState } from "@/components/store/EmptyState";
import { QuickRequest } from "@/components/store/QuickRequest";
import { CategoryIcon } from "@/components/store/CategoryIcon";

export const Route = createFileRoute("/categoria/$slug")({
  loader: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Categoria | Joyfarma" }, { name: "robots", content: "noindex" }] };
    const c = loaderData.category;
    return {
      meta: [
        { title: `${c.name} | Joyfarma Camama` },
        { name: "description", content: `${c.description} Peça na Joyfarma pelo WhatsApp.` },
        { property: "og:title", content: `${c.name} | Joyfarma Camama` },
        { property: "og:description", content: c.description },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useLoaderData();
  const products = productsByCategory(category.slug);

  return (
    <>
      <PageIntro
        crumbs={[{ label: "Categorias", kind: "categories" }, { label: category.name }]}
        title={category.name}
        description={category.description}
      />
      <div className="container-page mt-6 md:mt-8">
        <ProductListing
          products={products}
          empty={
            <EmptyState
              icon={<CategoryIcon name={category.icon} className="h-7 w-7" />}
              title="Produtos a caminho"
              description="Estamos a publicar os produtos desta categoria. Diga-nos o que procura e junte ao seu pedido — a equipa confirma consigo."
            >
              <div className="mx-auto max-w-xl text-left">
                <QuickRequest compact className="border-0 bg-transparent p-0 md:p-0" />
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a
                  href={whatsappLink(`Olá, Joyfarma! Procuro um produto de ${category.name.toLowerCase()}:`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  Perguntar no WhatsApp
                </a>
                <Link
                  to="/categorias"
                  className="inline-flex h-11 items-center rounded-lg border bg-background px-4 text-sm font-semibold hover:bg-accent"
                >
                  Outras categorias
                </Link>
              </div>
            </EmptyState>
          }
        />
        {products.length > 0 && <QuickRequest className="mt-10" />}
      </div>
    </>
  );
}
