import { useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog-types";
import { usePersonal } from "@/lib/personal";
import { cn } from "@/lib/utils";

/** Heart toggle: saves the product to "A minha lista" on this device. */
export function FavoriteButton({
  product,
  variant = "overlay",
  className,
}: {
  product: Product;
  variant?: "overlay" | "inline";
  className?: string;
}) {
  const { ready, isFavorite, toggleFavorite } = usePersonal();
  const navigate = useNavigate();
  const active = ready && isFavorite(product.id);

  const onClick = () => {
    const added = toggleFavorite(product.id);
    if (added) {
      toast.success("Guardado em «A minha lista»", {
        description: "Encontre-o depressa da próxima vez.",
        action: { label: "Ver lista", onClick: () => navigate({ to: "/a-minha-lista" }) },
      });
    } else {
      toast("Retirado de «A minha lista»");
    }
  };

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-colors",
          active ? "border-primary/30 bg-primary-soft text-primary" : "text-foreground hover:border-primary/40 hover:text-primary",
          className,
        )}
      >
        <Heart className={cn("h-4 w-4", active && "fill-current")} aria-hidden />
        {active ? "Na minha lista" : "Guardar"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Retirar ${product.name} da minha lista` : `Guardar ${product.name} na minha lista`}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full bg-background/90 shadow-soft backdrop-blur transition-colors hover:text-primary",
        active ? "text-primary" : "text-muted-foreground",
        className,
      )}
    >
      <Heart className={cn("h-5 w-5", active && "fill-current animate-pop")} aria-hidden />
    </button>
  );
}
