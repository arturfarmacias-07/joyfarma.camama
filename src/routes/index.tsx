import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import interiorImg from "@/assets/joy/joyfarma-interior.jpg.asset.json";
import shelvesImg from "@/assets/joy/joyfarma-shelves.jpg.asset.json";
import babyImg from "@/assets/joy/joyfarma-baby.jpg.asset.json";
import { STORE, whatsappLink } from "@/config/store";
import { featuredProducts } from "@/data/catalog";
import { FAQ } from "@/data/faq";
import { SearchBox } from "@/components/store/SearchBox";
import { CategoryTiles } from "@/components/store/CategoryTiles";
import { ProductGrid } from "@/components/store/ProductCard";
import { QuickRequest } from "@/components/store/QuickRequest";
import { HowToOrder, OrderConfirmationNote } from "@/components/store/HowToOrder";
import { FaqList } from "@/components/store/FaqList";
import { StoreInfo } from "@/components/store/StoreInfo";
import { SectionHeading } from "@/components/store/PageIntro";
import { LastOrderCard } from "@/components/store/LastOrderCard";
import { EmptyState } from "@/components/store/EmptyState";
import { RecentlyViewed } from "@/components/store/RecentlyViewed";
import { InstallAppCard } from "@/components/store/InstallAppCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Joyfarma — Farmácia online no Camama | Peça pelo WhatsApp" },
      {
        name: "description",
        content:
          "Encontre medicamentos, vitaminas, higiene, mamã e bebé e acessórios de saúde na Joyfarma, Rotunda do Camama, Luanda. Prepare o pedido e envie pelo WhatsApp.",
      },
      { property: "og:title", content: "Joyfarma — Farmácia online no Camama" },
      {
        property: "og:description",
        content: "Escolha os produtos, envie o pedido pelo WhatsApp e a equipa Joyfarma confirma consigo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-primary-deep text-hero-foreground">
      <img
        src={interiorImg.url}
        alt=""
        aria-hidden
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover md:hidden"
      />
      <div className="absolute inset-0 -z-10 hero-overlay" />
      <div className="container-page grid grid-cols-1 items-center gap-10 py-8 md:grid-cols-[1.15fr_1fr] md:py-14 lg:py-16">
        <div className="min-w-0 animate-fade-up">
          <p className="eyebrow inline-flex items-center gap-2.5 text-hero-muted">
            <span className="status-dot" aria-hidden />
            Aberta 24 horas · {STORE.address.line1}
          </p>
          <h1 className="mt-4 text-[1.875rem] font-bold leading-[1.12] md:text-5xl lg:text-[3.4rem]">
            Encontre os seus produtos de saúde de forma simples e rápida.
          </h1>
          <p className="mt-3 max-w-xl text-[0.9375rem] text-hero-muted md:mt-4 md:text-lg">
            Explore as categorias, encontre o produto que procura e envie o seu pedido pelo WhatsApp. A nossa equipa confirma consigo.
          </p>
          <div className="mt-6 max-w-xl">
            <SearchBox variant="hero" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              to="/categorias"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-hero-foreground px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
            >
              Ver produtos
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a
              href={whatsappLink("Olá, Joyfarma! Gostaria de ajuda com um pedido.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-action px-5 text-sm font-semibold text-action-foreground transition-colors hover:bg-action-hover"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Falar no WhatsApp
            </a>
          </div>
          <p className="mt-4 text-xs text-hero-muted">
            Os pedidos online são confirmados pela equipa no WhatsApp.
          </p>
        </div>

        <div className="relative hidden h-[30rem] md:block" aria-hidden>
          <img
            src={interiorImg.url}
            alt=""
            className="absolute right-0 top-0 h-[85%] w-[68%] rounded-2xl object-cover shadow-lift"
          />
          <img
            src={shelvesImg.url}
            alt=""
            className="absolute bottom-0 left-0 h-[55%] w-[46%] rounded-2xl border-4 border-primary-deep object-cover shadow-lift"
          />
        </div>
      </div>
    </section>
  );
}

function Index() {
  const featured = featuredProducts();

  return (
    <>
      <Hero />
      <LastOrderCard />

      <section className="container-page mt-10 md:mt-16">
        <SectionHeading
          eyebrow="Categorias"
          title="O que procura hoje?"
          action={
            <Link to="/categorias" className="hidden text-sm font-semibold text-primary hover:underline md:inline">
              Ver todas
            </Link>
          }
        />
        <CategoryTiles />
      </section>

      <section className="container-page mt-12 md:mt-20">
        <SectionHeading eyebrow="Selecionados pela farmácia" title="Destaques Joyfarma" />
        {featured.length > 0 ? (
          <ProductGrid products={featured} />
        ) : (
          <EmptyState
            title="Catálogo em preparação"
            description="Estamos a publicar os produtos. Entretanto, peça pelo nome — a equipa confirma consigo."
          />
        )}
      </section>

      <RecentlyViewed className="container-page mt-12 md:mt-20" />

      <section className="container-page mt-10 md:mt-14">
        <QuickRequest className="bg-secondary" />
      </section>

      <InstallAppCard className="mt-10 md:hidden" />

      <section className="container-page mt-12 md:mt-20">
        <SectionHeading
          eyebrow="Simples e sem registo"
          title="Como encomendar"
          action={
            <Link to="/como-encomendar" className="hidden text-sm font-semibold text-primary hover:underline md:inline">
              Saber mais
            </Link>
          }
        />
        <HowToOrder />
        <OrderConfirmationNote className="mt-4" />
      </section>

      <section className="container-page mt-12 md:mt-20">
        <SectionHeading eyebrow="Visite-nos" title="Uma farmácia real, perto de si" />
        <div className="no-scrollbar -mx-4 mb-5 flex snap-x gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:px-0">
          {[
            { src: interiorImg.url, alt: "Interior da Farmácia Joyfarma no Camama" },
            { src: shelvesImg.url, alt: "Prateleiras organizadas da Joyfarma" },
            { src: babyImg.url, alt: "Secção de mamã e bebé da Joyfarma" },
          ].map((img) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              loading="lazy"
              className="aspect-[4/3] w-[78%] shrink-0 snap-start rounded-2xl object-cover md:w-full"
            />
          ))}
        </div>
        <StoreInfo />
      </section>

      <section className="container-page mt-12 md:mt-20">
        <SectionHeading
          eyebrow="Dúvidas"
          title="Perguntas frequentes"
          action={
            <Link to="/perguntas-frequentes" className="text-sm font-semibold text-primary hover:underline">
              Ver todas
            </Link>
          }
        />
        <FaqList items={FAQ.slice(0, 5)} />
      </section>

      <section className="container-page mt-12 md:mt-20">
        <div className="flex flex-col items-start gap-5 rounded-3xl bg-primary p-6 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <h2 className="text-xl font-bold md:text-2xl">Precisa de ajuda a encontrar um produto?</h2>
            <p className="mt-1.5 text-sm text-hero-muted md:text-base">
              Envie-nos o nome do produto no WhatsApp. A equipa responde e confirma consigo.
            </p>
          </div>
          <a
            href={whatsappLink("Olá, Joyfarma! Procuro um produto:")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-lg bg-action px-5 text-sm font-semibold text-action-foreground hover:bg-action-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Falar no WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
