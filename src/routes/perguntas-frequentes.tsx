import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/store/PageIntro";
import { FaqList } from "@/components/store/FaqList";

export const Route = createFileRoute("/perguntas-frequentes")({
  head: () => ({
    meta: [
      { title: "Perguntas frequentes | Joyfarma" },
      { name: "description", content: "Respostas sobre encomendas, confirmação, preços e contacto da Farmácia Joyfarma." },
      { property: "og:title", content: "Perguntas frequentes | Joyfarma" },
      { property: "og:description", content: "Tudo sobre como encomendar na Joyfarma pelo WhatsApp." },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <>
      <PageIntro crumbs={[{ label: "Perguntas frequentes" }]} title="Perguntas frequentes" />
      <div className="container-page mt-6 max-w-3xl">
        <FaqList />
      </div>
    </>
  );
}
