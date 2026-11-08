import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { usePersonal } from "@/lib/personal";
import { useCart } from "@/lib/cart";
import { canAddToCart } from "@/lib/format";
import { PageIntro } from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/store/EmptyState";
import { RecentlyViewed } from "@/components/store/RecentlyViewed";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/a-minha-lista")({
  head: () => ({
    meta: [
      { title: "A minha lista | Joyfarma" },
      { name: "description", content: "Os produtos que guardou na Joyfarma, prontos a juntar ao carrinho e pedir pelo WhatsApp." },
      { property: "og:title", content: "A minha lista | Joyfarma" },
      { property: "og:description", content: "Os seus produtos guardados na Joyfarma." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyListPage,
});

function MyListPage() {
  const { ready, favorites, clearFavorites } = usePersonal();
  const { addProduct } = useCart();
  const navigate = useNavigate();
  const addable = favorites.filter(canAddToCart);

  const addAll = () => {
    for (const p of addable) addProduct(p.id, 1);
    toast.success(`${addable.length} ${addable.length === 1 ? "produto adicionado" : "produtos adicionados"} ao carrinho`);
    navigate({ to: "/carrinho" });
  };

  return (
    <>
      <PageIntro
        crumbs={[{ label: "A minha lista" }]}
        title="A minha lista"
        description={
          ready && favorites.length > 0
            ? `${favorites.length} ${favorites.length === 1 ? "produto guardado" : "produtos guardados"} neste aparelho`
            : "Guarde os produtos que compra com frequência e encontre-os num toque."
        }
      />
      <div className="container-page mt-6 space-y-6">
        {!ready ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-busy>
            <Skeleton className="aspect-[3/4] rounded-2xl" />
            <Skeleton className="aspect-[3/4] rounded-2xl" />
          </div>
        ) : favorites.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-7 w-7" aria-hidden />}
            title="Ainda não guardou produtos"
            description="Toque no coração de um produto para o guardar aqui. A lista fica só neste aparelho, sem conta."
          >
            <Link
              to="/categorias"
              className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-deep"
            >
              Ver produtos
            </Link>
          </EmptyState>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              {addable.length > 0 && (
                <button
                  type="button"
                  onClick={addAll}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-deep"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden />
                  Adicionar tudo ao carrinho
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  clearFavorites();
                  toast("Lista esvaziada");
                }}
                className="h-12 px-2 text-sm text-muted-foreground hover:text-destructive"
              >
                Esvaziar lista
              </button>
            </div>
            <ProductGrid products={favorites} />
          </>
        )}
        <RecentlyViewed className="pt-6" />
      </div>
    </>
  );
}
