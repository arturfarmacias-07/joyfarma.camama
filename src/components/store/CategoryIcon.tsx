import {
  Activity,
  Apple,
  Bandage,
  CalendarHeart,
  CupSoda,
  Dumbbell,
  Flame,
  Flower2,
  Hand,
  Heart,
  HeartPulse,
  Milk,
  ShieldCheck,
  Smile,
  Wind,
  type LucideProps,
} from "lucide-react";
import type { CategoryIcon as IconName } from "@/data/categories";

const MAP = {
  activity: Activity,
  wind: Wind,
  "shield-check": ShieldCheck,
  heart: Heart,
  bandage: Bandage,
  flame: Flame,
  "calendar-heart": CalendarHeart,
  dumbbell: Dumbbell,
  "cup-soda": CupSoda,
  smile: Smile,
  "flower-2": Flower2,
  "heart-pulse": HeartPulse,
  milk: Milk,
  hand: Hand,
  apple: Apple,
} as const;

export function CategoryIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = MAP[name];
  return <Icon aria-hidden {...props} />;
}
