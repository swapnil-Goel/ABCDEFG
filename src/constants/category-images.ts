import type { CategoryId } from "./categories";

/** Fallback artwork when a listing has no photo of its own. */
export const CATEGORY_IMAGE: Record<CategoryId, string> = {
  electronics: "/images/placeholders/electronics.svg",
  books: "/images/placeholders/books.svg",
  furniture: "/images/placeholders/furniture.svg",
  sports: "/images/placeholders/sports.svg",
  music: "/images/placeholders/music.svg",
  camping: "/images/placeholders/camping.svg",
  appliances: "/images/placeholders/appliances.svg",
};

export const LISTING_IMAGE_BUCKET = "listing-images";
