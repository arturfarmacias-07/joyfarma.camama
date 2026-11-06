import type { ReactNode } from "react";
import { PackageSearch } from "lucide-react";

export function EmptyState({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed bg-secondary/60 px-5 py-10 text-center md:py-14">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-background text-primary shadow-soft">
        {icon ?? <PackageSearch className="h-7 w-7" aria-hidden />}
      </div>
      <h2 className="mt-4 text-lg font-semibold md:text-xl">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
