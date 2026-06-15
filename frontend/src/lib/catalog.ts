import type { IconName } from "@/components/ui/Icon";

/*
 * Maps a free-text category (English seed data or Spanish backend values) to a
 * design glyph + a placeholder "tone" (oklch hue) so duotone image fallbacks
 * stay visually varied and on-brand.
 */
type CatMeta = { glyph: IconName; tone: number; label: string };

const TABLE: { match: string[]; meta: CatMeta }[] = [
  {
    match: ["fruit", "fruta"],
    meta: { glyph: "apple", tone: 18, label: "Frutas" },
  },
  {
    match: ["veg", "verdura", "hortaliz"],
    meta: { glyph: "carrot", tone: 150, label: "Verduras" },
  },
  {
    match: ["dairy", "egg", "lácteo", "lacteo", "huevo", "queso"],
    meta: { glyph: "egg", tone: 80, label: "Lácteos y Huevos" },
  },
  {
    match: ["meat", "poultry", "carne", "ave", "pollo"],
    meta: { glyph: "meat", tone: 25, label: "Carnes y Aves" },
  },
  {
    match: ["bakery", "bread", "pan"],
    meta: { glyph: "bread", tone: 40, label: "Panadería" },
  },
  {
    match: ["pantry", "despensa", "miel", "honey"],
    meta: { glyph: "jar", tone: 70, label: "Despensa" },
  },
  {
    match: ["beverage", "drink", "bebida", "café", "cafe", "té", "te "],
    meta: { glyph: "cup", tone: 35, label: "Bebidas" },
  },
  {
    match: ["eco", "household", "hogar"],
    meta: { glyph: "leaf", tone: 150, label: "Hogar Eco" },
  },
];

export function categoryMeta(category?: string | null): CatMeta {
  const c = (category ?? "").toLowerCase();
  for (const entry of TABLE) {
    if (entry.match.some((m) => c.includes(m))) return entry.meta;
  }
  return { glyph: "leaf", tone: 130, label: category || "Producto" };
}

/** Deterministic tone (0-360) from any string, for stable placeholder colors. */
export function toneFromString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}
