import type { Coordinates, Product } from "@/data/products";
import type { Seller } from "@/data/sellers";
import { calculateDistance } from "@/lib/geo";

export type ProducerSummary = {
  id: string;
  name: string;
  /** Region or location line shown under the name. */
  place?: string;
  story?: string;
  tags?: string[];
  since?: number;
  productCount: number;
  /** Average rating across the producer's products, when any are rated. */
  rating?: number;
  /** A product image used as the cover, or null for the duotone placeholder. */
  cover?: string | null;
  /** The producer's coordinates, when known (drives the map pins). */
  coords?: Coordinates;
  /** Distance in km to the producer, when the user's location is known. */
  distanceKm?: number | null;
  /** True when an admin has verified the producer (registered sellers only). */
  verified?: boolean;
};

/**
 * Builds one summary per producer for the directory / map views. Seeds from the
 * registered seller directory (rich profile data) and folds in any seller
 * referenced only by products, so every farm with products is listed even
 * before it registers a full profile. Sorted closest-first when the user's
 * location is known, otherwise by product count.
 */
export function buildProducerSummaries(
  sellers: Seller[],
  products: Product[],
  userCoords: Coordinates | null,
): ProducerSummary[] {
  const byId = new Map<string, ProducerSummary>();

  const productsBySeller = new Map<string, Product[]>();
  for (const product of products) {
    const sellerId = product.seller?.id;
    if (!sellerId) continue;
    const list = productsBySeller.get(sellerId) ?? [];
    list.push(product);
    productsBySeller.set(sellerId, list);
  }

  const summarize = (
    id: string,
    base: {
      name: string;
      place?: string;
      story?: string;
      tags?: string[];
      since?: number;
      coords?: Coordinates;
      verified?: boolean;
    },
  ): ProducerSummary => {
    const sellerProducts = productsBySeller.get(id) ?? [];
    const rated = sellerProducts.filter(
      (p): p is Product & { rating: number } => typeof p.rating === "number",
    );
    const rating =
      rated.length > 0
        ? rated.reduce((sum, p) => sum + p.rating, 0) / rated.length
        : undefined;
    const cover = sellerProducts.find((p) => p.image)?.image ?? null;
    const distanceKm =
      userCoords && base.coords
        ? calculateDistance(userCoords, base.coords)
        : null;
    return {
      id,
      name: base.name,
      place: base.place,
      story: base.story,
      tags: base.tags,
      since: base.since,
      productCount: sellerProducts.length,
      rating,
      cover,
      coords: base.coords,
      distanceKm,
      verified: base.verified,
    };
  };

  for (const seller of sellers) {
    byId.set(
      seller.id,
      summarize(seller.id, {
        name: seller.name,
        place: seller.region ?? seller.location,
        story: seller.story,
        tags: seller.tags,
        since: seller.since,
        coords: seller.coords,
        verified: seller.verificationStatus === "VERIFIED",
      }),
    );
  }

  // Producers that only appear via their products (no directory profile yet).
  for (const [sellerId, group] of productsBySeller) {
    if (byId.has(sellerId)) continue;
    const seller = group[0]?.seller;
    if (!seller) continue;
    byId.set(
      sellerId,
      summarize(sellerId, {
        name: seller.name,
        place: seller.location,
        coords: seller.coords,
      }),
    );
  }

  const list = Array.from(byId.values());
  list.sort((a, b) => {
    if (a.distanceKm != null && b.distanceKm != null) {
      return a.distanceKm - b.distanceKm;
    }
    return b.productCount - a.productCount;
  });
  return list;
}
