import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { productsByCategory } from "@/data/catalog";
import { CategoryIcon } from "./CategoryIcon";

export function CategoryTiles() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
      {CATEGORIES.map((c, i) => {
        const count = productsByCategory(c.slug).length;
        return (
          <li key={c.slug} className={i === CATEGORIES.length - 1 ? "col-span-2 md:col-span-1" : undefined}>
            <Link
              to="/categoria/$slug"
              params={{ slug: c.slug }}
              className="group flex h-full flex-col justify-between gap-6 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft md:p-5"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <CategoryIcon name={c.icon} className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-display text-[0.9375rem] font-semibold leading-tight md:text-base">{c.name}</span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary">
                  {count > 0 ? `${count} ${count === 1 ? "produto" : "produtos"}` : "Explorar"}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
