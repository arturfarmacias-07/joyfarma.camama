import { Link, useNavigate } from "@tanstack/react-router";
import { Check, FileText, ImageOff, MessageCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog-types";
import { getCategory } from "@/data/categories";
import { AVAILABILITY_LABEL, canAddToCart, formatKz, visibleAvailability, visiblePrice } from "@/lib/format";
import { productQuestionLink } from "@/lib/order";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "./FavoriteButton";

export function ProductImage({ product, className }: { product: Product; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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

export function ProductCard({ product }: { product: Product }) {
  const price = visiblePrice(product);
  const availability = visibleAvailability(product);
  const category = getCategory(product.category);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-soft">
      <div className="relative">
        <Link to="/produto/$slug" params={{ slug: product.slug }} className="block" tabIndex={-1} aria-hidden>
          <ProductImage product={product} className="aspect-square" />
        </Link>
        <FavoriteButton product={product} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
        <div className="min-h-[1.125rem] text-[0.6875rem] font-semibold uppercase tracking-wider text-primary">
          {product.brand ?? category?.short}
        </div>
        <h3 className="font-sans text-[0.9375rem] font-semibold leading-snug">
          <Link to="/produto/$slug" params={{ slug: product.slug }} className="line-clamp-2 hover:text-primary">
            {product.name}
          </Link>
        </h3>
        {product.brand && <p className="text-xs text-muted-foreground">{category?.name}</p>}
        <div className="flex flex-wrap gap-1.5">
          {product.prescription && <PrescriptionBadge />}
          {availability && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold",
                availability === "disponivel" ? "bg-action-soft text-action" : "bg-muted text-muted-foreground",
              )}
            >
              {AVAILABILITY_LABEL[availability]}
            </span>
          )}
        </div>
        <div className="mt-auto pt-1">
          {price != null ? (
            <p className="font-display text-lg font-bold text-foreground">{formatKz(price)}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Preço confirmado pela farmácia</p>
          )}
        </div>
        <AddToCartButton product={product} full />
      </div>
    </article>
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
