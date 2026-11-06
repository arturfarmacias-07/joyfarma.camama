import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/store/PageIntro";
import { StoreInfo } from "@/components/store/StoreInfo";

export const Route = createFileRoute("/contactos")({
  head: () => ({
    meta: [
      { title: "Contactos e localização | Joyfarma Camama" },
      {
        name: "description",
        content: "Farmácia Joyfarma, Rotunda do Camama, Luanda. Aberta 24 horas. Telefone e WhatsApp 939 220 382.",
      },
      { property: "og:title", content: "Contactos | Joyfarma Camama" },
      { property: "og:description", content: "Rotunda do Camama, Luanda · Aberta 24 horas · 939 220 382" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Contactos" }]}
        title="Contactos e localização"
        description="Fale connosco pelo WhatsApp ou telefone, ou visite-nos na Rotunda do Camama."
      />
      <div className="container-page mt-6">
        <StoreInfo />
      </div>
    </>
  );
}
