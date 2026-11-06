import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export type Crumb =
  | { label: string; kind: "categories" }
  | { label: string; kind: "category"; slug: string }
  | { label: string; kind?: "current" };

function CrumbLink({ c }: { c: Crumb }) {
  if (c.kind === "categories")
    return (
      <Link to="/categorias" className="hover:text-primary">
        {c.label}
      </Link>
    );
  if (c.kind === "category")
    return (
      <Link to="/categoria/$slug" params={{ slug: c.slug }} className="hover:text-primary">
        {c.label}
      </Link>
    );
  return (
    <span aria-current="page" className="line-clamp-1 text-foreground">
      {c.label}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Caminho" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link to="/" className="hover:text-primary">
            Início
          </Link>
        </li>
        {items.map((c) => (
          <li key={c.label} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <CrumbLink c={c} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({
  crumbs,
  title,
  description,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  description?: string | undefined;
  children?: ReactNode;
}) {
  return (
    <div className="container-page pt-5 md:pt-8">
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-3 text-2xl font-bold text-foreground md:text-4xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl text-[0.9375rem] text-muted-foreground md:text-base">{description}</p>}
      {children}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 md:mb-7">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5 text-action">{eyebrow}</p>}
        <h2 className="text-xl font-bold md:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}
