import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MAX_QTY, parseQtyInput } from "@/lib/order";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange: (n: number) => void;
  label: string;
  size?: "sm" | "md";
  min?: number;
}

/**
 * − / + buttons plus a field where the customer can type the quantity (e.g. 10).
 * Invalid entries (empty, 0, negative, letters) are rejected and the last valid value is restored.
 */
export function QtyStepper({ value, onChange, label, size = "md", min = 1 }: Props) {
  const [draft, setDraft] = useState(String(value));
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setDraft(String(value));
    setInvalid(false);
  }, [value]);

  const commit = () => {
    const n = parseQtyInput(draft);
    if (n == null || n < min) {
      setDraft(String(value));
      setInvalid(false);
      return;
    }
    setInvalid(false);
    if (n !== value) onChange(n);
    else setDraft(String(value));
  };

  const btn = cn(
    "grid place-items-center rounded-md text-primary transition-colors hover:bg-accent disabled:opacity-40 disabled:hover:bg-transparent",
    size === "sm" ? "h-9 w-9" : "h-11 w-11",
  );
  return (
    <div
      role="group"
      aria-label={`Quantidade de ${label}`}
      className={cn(
        "inline-flex items-center rounded-lg border bg-background",
        size === "sm" ? "h-10" : "h-12",
        invalid && "border-destructive",
      )}
    >
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Diminuir quantidade">
        <Minus className="h-4 w-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        enterKeyHint="done"
        maxLength={2}
        value={draft}
        onChange={(e) => {
          const v = e.target.value.replace(/[^\d]/g, "");
          setDraft(v);
          setInvalid(v !== "" && parseQtyInput(v) == null);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            (e.target as HTMLInputElement).blur();
          }
        }}
        onFocus={(e) => e.target.select()}
        aria-label={`Quantidade de ${label} (1 a ${MAX_QTY})`}
        aria-invalid={invalid || undefined}
        className="w-9 bg-transparent text-center text-sm font-semibold tabular-nums outline-none focus:rounded focus:bg-accent"
      />
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Aumentar quantidade">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
