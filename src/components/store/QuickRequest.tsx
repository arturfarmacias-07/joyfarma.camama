import { useId, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

/**
 * Lets the customer add any product by name to the order —
 * the pharmacy confirms it on WhatsApp. Essential while the catalogue is being published.
 */
export function QuickRequest({
  title = "Não encontra o que procura?",
  description = "Escreva o nome do produto e junte-o ao seu pedido. A equipa confirma consigo pelo WhatsApp.",
  defaultValue = "",
  className,
  compact = false,
}: {
  title?: string;
  description?: string;
  defaultValue?: string;
  className?: string;
  compact?: boolean;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const { addRequest } = useCart();
  const navigate = useNavigate();

  return (
    <div className={cn("rounded-2xl border bg-card p-4 md:p-6", className)}>
      {!compact && (
        <>
          <h2 className="text-lg font-semibold md:text-xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </>
      )}
      <form
        className={cn("flex flex-col gap-2 sm:flex-row", !compact && "mt-4")}
        onSubmit={(e) => {
          e.preventDefault();
          const v = value.trim();
          if (!v) return;
          addRequest(v);
          toast.success(`«${v}» adicionado ao pedido`, {
            description: "A disponibilidade é confirmada pela equipa.",
            action: { label: "Ver carrinho", onClick: () => navigate({ to: "/carrinho" }) },
          });
          setValue("");
        }}
      >
        <label htmlFor={id} className="sr-only">
          Nome do produto
        </label>
        <input
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={120}
          placeholder="Ex.: nome e dosagem do produto"
          className="h-12 w-full min-w-0 rounded-lg sm:flex-1 border border-input bg-background px-3.5 text-[0.9375rem] outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-deep disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Adicionar ao pedido
        </button>
      </form>
    </div>
  );
}
