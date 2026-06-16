import type { Product } from "@/data/products";
import { apiRequest } from "@/lib/services/http-client";
import { normalizeProduct } from "@/lib/services/products-http";

const FAVORITES_PATH = "/favorites";

type ApiFavorite = Parameters<typeof normalizeProduct>[0];

/** Full favorited products (with seller info), most recently saved first. */
export async function getFavorites(): Promise<Product[]> {
  const raw = await apiRequest<ApiFavorite[]>(FAVORITES_PATH, {
    method: "GET",
  });
  return (raw ?? []).map(normalizeProduct);
}

/** Just the ids — lighter payload used to drive the heart toggle state. */
export async function getFavoriteIds(): Promise<string[]> {
  return apiRequest<string[]>(`${FAVORITES_PATH}/ids`, { method: "GET" });
}

export async function addFavorite(productId: string): Promise<void> {
  await apiRequest(`${FAVORITES_PATH}/${productId}`, { method: "POST" });
}

export async function removeFavorite(productId: string): Promise<void> {
  await apiRequest(`${FAVORITES_PATH}/${productId}`, { method: "DELETE" });
}
