import { usePersonal } from "@/lib/personal";
import { ProductGrid } from "./ProductCard";
import { SectionHeading } from "./PageIntro";
import { cn } from "@/lib/utils";

/** Products this visitor opened recently (stored only on this device). */
export function RecentlyViewed({ excludeId, className, limit = 4 }: { excludeId?: string; className?: string; limit?: number }) {
  const { ready, recent } = usePersonal();
  if (!ready) return null;
  const items = recent.filter((p) => p.id !== excludeId).slice(0, limit);
  if (items.length === 0) return null;

  return (
    <section aria-label="Vistos recentemente" className={cn("animate-fade-up", className)}>
      <SectionHeading eyebrow="Continuar de onde ficou" title="Vistos recentemente" />
      <ProductGrid products={items} />
    </section>
  );
}
