import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/store";
import { PageIntro } from "@/components/store/PageIntro";
import { HowToOrder, OrderConfirmationNote } from "@/components/store/HowToOrder";

export const Route = createFileRoute("/como-encomendar")({
  head: () => ({
    meta: [
      { title: "Como encomendar | Joyfarma" },
      {
        name: "description",
        content: "Escolha os produtos, adicione ao carrinho e envie o pedido pelo WhatsApp. A Joyfarma confirma consigo.",
      },
      { property: "og:title", content: "Como encomendar na Joyfarma" },
      { property: "og:description", content: "Quatro passos simples, sem criar conta." },
    ],
  }),
  component: HowToOrderPage,
});

function HowToOrderPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Como encomendar" }]}
        title="Como encomendar"
        description="Quatro passos simples, sem criar conta."
      />
      <div className="container-page mt-6 space-y-5">
        <HowToOrder />
        <OrderConfirmationNote />
        <div className="flex flex-wrap gap-2.5 pt-2">
          <Link
            to="/categorias"
            className="inline-flex h-12 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-deep"
          >
            Começar a escolher
          </Link>
          <a
            href={whatsappLink("Olá, Joyfarma! Gostaria de ajuda com um pedido.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-action px-5 text-sm font-semibold text-action-foreground hover:bg-action-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Pedir ajuda no WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
