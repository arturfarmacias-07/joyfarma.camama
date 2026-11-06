import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { FileText, Info, MessageCircle } from "lucide-react";
import { getProduct, relatedProducts } from "@/data/catalog";
import { getCategory } from "@/data/categories";
import { STORE } from "@/config/store";
import { AVAILABILITY_LABEL, canAddToCart, formatKz, visibleAvailability, visiblePrice } from "@/lib/format";
import { productQuestionLink } from "@/lib/order";
import { Breadcrumbs } from "@/components/store/PageIntro";
import { AddToCartButton, ProductGrid, ProductImage, PrescriptionBadge } from "@/components/store/ProductCard";
import { QtyStepper } from "@/components/store/QtyStepper";
import { OrderConfirmationNote } from "@/components/store/HowToOrder";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/produto/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Produto | Joyfarma" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const title = `${p.name}${p.brand ? ` — ${p.brand}` : ""} | Joyfarma`;
    const desc = (p.description ?? `${p.name} na Joyfarma, Rotunda do Camama. Peça pelo WhatsApp.`).slice(0, 155);
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const [qty, setQty] = useState(1);
  const category = getCategory(product.category)!;
  const price = visiblePrice(product);
  const availability = visibleAvailability(product);
  const addable = canAddToCart(product);
  const related = relatedProducts(product);

  return (
    <div className="container-page pt-5 md:pt-8">
      <Breadcrumbs
        items={[
          { label: category.name, kind: "category", slug: category.slug },
          { label: product.name },
        ]}
      />

      <div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-10 lg:gap-14">
        <ProductImage product={product} className="aspect-[5/4] rounded-2xl border md:aspect-square" />

        <div className="flex flex-col">
          {product.brand && <p className="eyebrow text-primary">{product.brand}</p>}
          <h1 className="mt-2 text-2xl font-bold leading-tight md:text-4xl">{product.name}</h1>
          <Link
            to="/categoria/$slug"
            params={{ slug: category.slug }}
            className="mt-2 w-fit text-sm text-muted-foreground hover:text-primary"
          >
            {category.name}
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {product.prescription && <PrescriptionBadge />}
            {availability && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                  availability === "disponivel" ? "bg-action-soft text-action" : "bg-muted text-muted-foreground",
                )}
              >
                {AVAILABILITY_LABEL[availability]}
              </span>
            )}
          </div>

          <div className="mt-5">
            {price != null ? (
              <p className="font-display text-3xl font-bold">{formatKz(price)}</p>
            ) : (
              <p className="text-sm text-muted-foreground">O preço é confirmado pela farmácia no WhatsApp.</p>
            )}
          </div>

          {product.description && (
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-foreground/85">{product.description}</p>
          )}

          {product.saleNotice && (
            <p className="mt-4 flex gap-2 rounded-xl bg-warning-soft p-3 text-sm text-warning-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {product.saleNotice}
            </p>
          )}

          {product.prescription && (
            <p className="mt-4 flex gap-2 rounded-xl bg-warning-soft p-3 text-sm text-warning-foreground">
              <FileText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {STORE.prescriptionMode === "cart-with-notice"
                ? "Medicamento sujeito a receita médica. A receita será pedida pela farmácia antes da confirmação."
                : "Medicamento sujeito a receita médica. Fale com a farmácia antes de encomendar."}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {addable && <QtyStepper value={qty} onChange={setQty} label={product.name} />}
            <div className="flex-1 [&>*]:h-12">
              <AddToCartButton product={product} qty={qty} full large />
            </div>
          </div>
          {addable && (
            <a
              href={productQuestionLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-action/40 text-sm font-semibold text-action transition-colors hover:bg-action-soft"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Perguntar sobre este produto
            </a>
          )}

          <OrderConfirmationNote className="mt-5" />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-xl font-bold md:text-2xl">Mais em {category.name}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
