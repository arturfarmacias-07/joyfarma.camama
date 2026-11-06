import { Baby, Leaf, Pill, Sparkles, Stethoscope, type LucideProps } from "lucide-react";
import type { CategoryIcon as IconName } from "@/data/categories";

const MAP = { pill: Pill, leaf: Leaf, sparkles: Sparkles, baby: Baby, stethoscope: Stethoscope } as const;

export function CategoryIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = MAP[name];
  return <Icon aria-hidden {...props} />;
}
