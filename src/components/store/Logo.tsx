import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Joyfarma, página inicial"
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-md",
        inverted ? "text-hero-foreground" : "text-primary",
        className,
      )}
    >
      <span
        className={cn(
          "grid h-9 w-8 place-items-center rounded-[5px] md:h-10 md:w-9",
          inverted ? "bg-hero-foreground text-primary" : "bg-primary text-primary-foreground",
        )}
      >
        <Plus className="h-6 w-6" strokeWidth={3.5} aria-hidden />
      </span>
      <span className="leading-none">
        <span className="block font-display text-[1.2rem] font-extrabold tracking-tight md:text-[1.35rem]">
          JOYFARMA<span className="text-action">.</span>
        </span>
        <span className="mt-1 block text-[0.5rem] font-semibold tracking-[0.24em] md:text-[0.55rem]">
          FARMÁCIA · CAMAMA
        </span>
      </span>
    </Link>
  );
}
