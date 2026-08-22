import {
  Armchair,
  BookOpen,
  Guitar,
  Laptop,
  Tent,
  Volleyball,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_IDS = [
  "electronics",
  "books",
  "furniture",
  "sports",
  "music",
  "camping",
  "appliances",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  label: string;
  blurb: string;
  icon: LucideIcon;
  /** Soft tint behind the icon. */
  tint: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "electronics",
    label: "Electronics",
    blurb: "Laptops, cameras, monitors",
    icon: Laptop,
    tint: "bg-brand-500/10 text-brand-600",
  },
  {
    id: "books",
    label: "Books & Notes",
    blurb: "Textbooks, prep sets",
    icon: BookOpen,
    tint: "bg-amber-500/10 text-amber-600",
  },
  {
    id: "furniture",
    label: "Furniture",
    blurb: "Chairs, desks, lamps",
    icon: Armchair,
    tint: "bg-emerald-500/10 text-emerald-600",
  },
  {
    id: "sports",
    label: "Sports",
    blurb: "Cycles, kits, racquets",
    icon: Volleyball,
    tint: "bg-orange-500/10 text-orange-600",
  },
  {
    id: "music",
    label: "Music",
    blurb: "Guitars, keyboards, mics",
    icon: Guitar,
    tint: "bg-rose-500/10 text-rose-600",
  },
  {
    id: "camping",
    label: "Camping & Travel",
    blurb: "Tents, bags, trek gear",
    icon: Tent,
    tint: "bg-lime-500/10 text-lime-600",
  },
  {
    id: "appliances",
    label: "Appliances",
    blurb: "Coolers, kettles, irons",
    icon: WashingMachine,
    tint: "bg-sky-500/10 text-sky-600",
  },
];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function categoryLabel(id: string): string {
  return getCategory(id)?.label ?? "Other";
}
