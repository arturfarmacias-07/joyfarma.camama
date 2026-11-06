import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/lib/order";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange: (n: number) => void;
  label: string;
  size?: "sm" | "md";
  min?: number;
}

export function QtyStepper({ value, onChange, label, size = "md", min = 1 }: Props) {
  const btn = cn(
    "grid place-items-center rounded-md text-primary transition-colors hover:bg-accent disabled:opacity-40 disabled:hover:bg-transparent",
    size === "sm" ? "h-9 w-9" : "h-11 w-11",
  );
  return (
    <div
      role="group"
      aria-label={`Quantidade de ${label}`}
      className={cn("inline-flex items-center rounded-lg border bg-background", size === "sm" ? "h-10" : "h-12")}
    >
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Diminuir quantidade">
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Aumentar quantidade">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
