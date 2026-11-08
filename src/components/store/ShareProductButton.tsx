import { Share2 } from "lucide-react";
import type { Product } from "@/lib/catalog-types";
import { cn } from "@/lib/utils";

/**
 * Lets a customer send the product to a family member or friend.
 * Uses the phone's share sheet when available; otherwise opens WhatsApp
 * so the customer picks the contact.
 */
export function ShareProductButton({ product, className }: { product: Product; className?: string }) {
  const onClick = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    const text = `Vi este produto na Joyfarma: ${product.name}${product.brand ? ` (${product.brand})` : ""}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: product.name, text, url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary",
        className,
      )}
    >
      <Share2 className="h-4 w-4" aria-hidden />
      Partilhar
    </button>
  );
}
