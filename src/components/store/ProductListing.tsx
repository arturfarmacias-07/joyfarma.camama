import { useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/catalog-types";
import { CATEGORIES, getCategory } from "@/data/categories";
import { visiblePrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductGrid } from "./ProductCard";

type Sort = "relevancia" | "nome" | "preco-asc" | "preco-desc";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary hover:text-primary",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Product list with filters and sorting that appear only when the data supports them
 * (e.g. brand filter needs 2+ brands, price sort needs confirmed prices).
 */
export function ProductListing({
  products,
  ranked = false,
  showCategoryFilter = false,
  empty,
}: {
  products: Product[];
  ranked?: boolean;
  showCategoryFilter?: boolean;
  empty: ReactNode;
}) {
  const [sort, setSort] = useState<Sort>(ranked ? "relevancia" : "nome");
  const [brand, setBrand] = useState<string | null>(null);
  const [sub, setSub] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "pt")),
    [products],
  );
  const subs = useMemo(() => [...new Set(products.map((p) => p.subcategory).filter(Boolean) as string[])], [products]);
  const cats = useMemo(
    () => CATEGORIES.filter((c) => products.some((p) => p.category === c.slug)),
    [products],
  );
  const hasPrices = products.some((p) => visiblePrice(p) != null);

  const shown = useMemo(() => {
    let list = products.filter(
      (p) => (!brand || p.brand === brand) && (!sub || p.subcategory === sub) && (!cat || p.category === cat),
    );
    if (sort === "nome") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "pt"));
    if (sort === "preco-asc" || sort === "preco-desc") {
      const dir = sort === "preco-asc" ? 1 : -1;
      list = [...list].sort((a, b) => {
        const pa = visiblePrice(a);
        const pb = visiblePrice(b);
        if (pa == null) return 1;
        if (pb == null) return -1;
        return (pa - pb) * dir;
      });
    }
    return list;
  }, [products, brand, sub, cat, sort]);

  if (products.length === 0) return <>{empty}</>;

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {showCategoryFilter && cats.length > 1 && (
            <>
              <Chip active={!cat} onClick={() => setCat(null)}>
                Todas
              </Chip>
              {cats.map((c) => (
                <Chip key={c.slug} active={cat === c.slug} onClick={() => setCat(cat === c.slug ? null : c.slug)}>
                  {c.short}
                </Chip>
              ))}
            </>
          )}
          {subs.length > 0 &&
            subs.map((s) => (
              <Chip key={s} active={sub === s} onClick={() => setSub(sub === s ? null : s)}>
                {s}
              </Chip>
            ))}
          {brands.length > 1 &&
            brands.map((b) => (
              <Chip key={b} active={brand === b} onClick={() => setBrand(brand === b ? null : b)}>
                {b}
              </Chip>
            ))}
        </div>
        <div className="flex items-center justify-between gap-3 md:justify-end">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {shown.length} {shown.length === 1 ? "produto" : "produtos"}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Ordenar</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-10 rounded-lg border border-input bg-background px-2.5 text-sm font-medium outline-none focus:border-primary"
            >
              {ranked && <option value="relevancia">Relevância</option>}
              <option value="nome">Nome (A–Z)</option>
              {hasPrices && <option value="preco-asc">Preço: menor primeiro</option>}
              {hasPrices && <option value="preco-desc">Preço: maior primeiro</option>}
            </select>
          </label>
        </div>
      </div>
      <ProductGrid products={shown} />
      {getCategory("") /* keeps tree-shaking predictable */}
    </div>
  );
}
