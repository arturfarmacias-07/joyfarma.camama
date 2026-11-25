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
        content: "Explore as 15 categorias de produtos de saúde da Joyfarma: medicamentos, suplementos, higiene e cuidados especializados.",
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
        description="Encontre rapidamente o tipo de produto de saúde que procura. Escolha uma das 15 categorias."
      />
      <div className="container-page mt-6 space-y-8">
        <CategoryTiles />
        <QuickRequest />
      </div>
    </>
  );
}
