import { createFileRoute, notFound } from "@tanstack/react-router";
import { FileClock, MessageCircle } from "lucide-react";
import { getLegalPage } from "@/data/legal";
import { STORE, whatsappLink } from "@/config/store";
import { PageIntro } from "@/components/store/PageIntro";
import { EmptyState } from "@/components/store/EmptyState";

export const Route = createFileRoute("/legal/$slug")({
  loader: ({ params }) => {
    const page = getLegalPage(params.slug);
    if (!page) throw notFound();
    return { page };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.page.title ?? "Informação legal"} | Joyfarma` },
      { name: "description", content: `${loaderData?.page.title ?? "Informação legal"} da ${STORE.legalName}.` },
      { property: "og:title", content: `${loaderData?.page.title ?? "Informação legal"} | Joyfarma` },
      { property: "og:description", content: `Documento da ${STORE.legalName}.` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LegalPage,
});

function LegalPage() {
  const { page } = Route.useLoaderData();
  return (
    <>
      <PageIntro crumbs={[{ label: page.title }]} title={page.title} />
      <div className="container-page mt-6 max-w-3xl">
        <EmptyState
          icon={<FileClock className="h-7 w-7" aria-hidden />}
          title="Documento em preparação"
          description={`Este documento será publicado após validação pela ${STORE.legalName}. Para qualquer questão, fale connosco.`}
        >
          <a
            href={whatsappLink(`Olá, Joyfarma! Tenho uma questão sobre: ${page.title}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Falar no WhatsApp
          </a>
        </EmptyState>
      </div>
    </>
  );
}
