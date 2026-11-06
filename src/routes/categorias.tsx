import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/store/PageIntro";
import { CategoryTiles } from "@/components/store/CategoryTiles";
import { QuickRequest } from "@/components/store/QuickRequest";

export const Route = createFileRoute("/categorias")({
  head: () => ({
    meta: [
      { title: "Categorias | Joyfarma Camama" },
      {
        name: "description",
        content: "Medicamentos, vitaminas e bem-estar, higiene e beleza, mamã e bebé e acessórios de saúde na Joyfarma.",
      },
      { property: "og:title", content: "Categorias | Joyfarma Camama" },
      { property: "og:description", content: "Explore as categorias da farmácia Joyfarma e prepare o seu pedido." },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Categorias" }]}
        title="Categorias"
        description="Escolha uma categoria para ver os produtos publicados."
      />
      <div className="container-page mt-6 space-y-8">
        <CategoryTiles />
        <QuickRequest />
      </div>
    </>
  );
}
