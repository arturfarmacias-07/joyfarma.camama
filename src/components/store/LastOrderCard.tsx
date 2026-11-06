import { useNavigate } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { getProductById } from "@/data/catalog";

/** Returning customers: one tap to rebuild their previous order. Stored only on this device. */
export function LastOrderCard() {
  const { ready, lastOrder, repeatLastOrder } = useCart();
  const navigate = useNavigate();
  if (!ready || !lastOrder || lastOrder.lines.length === 0) return null;

  const names = lastOrder.lines
    .map((l) => (l.kind === "request" ? l.label : getProductById(l.id)?.name))
    .filter(Boolean) as string[];
  if (names.length === 0) return null;
  const date = new Date(lastOrder.at).toLocaleDateString("pt-PT", { day: "numeric", month: "long" });

  return (
    <section aria-labelledby="ultimo-pedido" className="container-page mt-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 animate-fade-up sm:flex-row sm:items-center sm:justify-between md:p-5">
        <div className="min-w-0">
          <p className="eyebrow text-action">Bem-vindo de volta</p>
          <h2 id="ultimo-pedido" className="mt-1 font-sans text-base font-semibold">
            O seu último pedido · {date}
          </h2>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{names.join(", ")}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            repeatLastOrder();
            toast.success("Pedido anterior adicionado ao carrinho");
            navigate({ to: "/carrinho" });
          }}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-soft px-4 text-sm font-semibold text-primary hover:bg-secondary"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Repetir pedido
        </button>
      </div>
    </section>
  );
}
