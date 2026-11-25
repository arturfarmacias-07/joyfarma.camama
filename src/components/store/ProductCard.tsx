import { Link, useNavigate } from "@tanstack/react-router";
import { Check, FileText, ImageOff, MessageCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog-types";
import { canAddToCart } from "@/lib/format";
import { productQuestionLink } from "@/lib/order";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

export function ProductImage({
  product,
  className,
  fit = "contain",
}: {
  product: Product;
  className?: string;
  fit?: "cover" | "contain";
}) {
  return (
    <div className={cn("relative overflow-hidden bg-white", className)}>
      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className={cn("h-full w-full", fit === "contain" ? "object-contain bg-white p-4" : "object-cover")}
        />
      ) : (
        <div className="grid h-full w-full place-items-center text-muted-foreground">
          <ImageOff className="h-8 w-8" aria-hidden />
          <span className="sr-only">Sem imagem</span>
        </div>
      )}
    </div>
  );
}

export function PrescriptionBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-warning-foreground">
      <FileText className="h-3 w-3" aria-hidden />
      Requer receita médica
    </span>
  );
}

export function AddToCartButton({
  product,
  qty = 1,
  full = false,
  large = false,
}: {
  product: Product;
  qty?: number;
  full?: boolean;
  large?: boolean;
}) {
  const { addProduct, qtyOf } = useCart();
  const navigate = useNavigate();
  const inCart = qtyOf(product.id);

  if (!canAddToCart(product)) {
    return (
      <a
        href={productQuestionLink(product)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-action/40 bg-action-soft px-3 text-sm font-semibold text-action transition-colors hover:bg-action hover:text-action-foreground",
          full && "w-full",
        )}
      >
        <MessageCircle className="h-4 w-4" aria-hidden />
        Consultar a farmácia
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        addProduct(product.id, qty);
        toast.success(`${product.name} adicionado`, {
          description: "Reveja o carrinho e envie o pedido pelo WhatsApp.",
          action: { label: "Ver carrinho", onClick: () => navigate({ to: "/carrinho" }) },
        });
      }}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors",
        inCart ? "bg-primary-soft text-primary hover:bg-secondary" : "bg-primary text-primary-foreground hover:bg-primary-deep",
        full && "w-full",
      )}
    >
      {inCart ? <Check className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
      {inCart
        ? large
          ? `No carrinho (${inCart}) · Adicionar mais`
          : `No carrinho (${inCart}) · +1`
        : large
          ? "Adicionar ao carrinho"
          : "Adicionar"}
    </button>
  );
}

/**
 * Catalogue card: exactly the product image, its name and one blue
 * "Adicionar ao carrinho" button — nothing else (owner specification).
 */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <Link to="/produto/$slug" params={{ slug: product.slug }} className="block" tabIndex={-1} aria-hidden>
        <ProductImage product={product} className="aspect-square" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 bg-white p-3 md:p-4">
        <h3 className="font-sans text-[0.9375rem] font-semibold leading-snug text-foreground md:text-base">
          <Link to="/produto/$slug" params={{ slug: product.slug }} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto">
          <CardAddButton product={product} />
        </div>
      </div>
    </article>
  );
}

/** The card button always reads "Adicionar ao carrinho" and adds this exact product. */
function CardAddButton({ product }: { product: Product }) {
  const { addProduct } = useCart();
  const navigate = useNavigate();
  if (!canAddToCart(product)) {
    // Prescription rule still applies: the product page explains it and offers WhatsApp.
    return (
      <Link
        to="/produto/$slug"
        params={{ slug: product.slug }}
        className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-deep"
      >
        Adicionar ao carrinho
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        addProduct(product.id, 1);
        toast.success(`${product.name} adicionado ao carrinho`, {
          action: { label: "Ver carrinho", onClick: () => navigate({ to: "/carrinho" }) },
        });
      }}
      className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-deep"
    >
      Adicionar ao carrinho
    </button>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
