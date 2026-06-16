import { Product } from '../../products/entities/product.entity';

export interface IFavoritesRepository {
  /** Products the user has favorited, most recently saved first. */
  listProducts(userId: string): Promise<Product[]>;
  /** Product ids the user has favorited (lightweight, for toggle state). */
  listProductIds(userId: string): Promise<string[]>;
  /** Idempotently mark a product as favorited. */
  add(userId: string, productId: string): Promise<void>;
  /** Remove a product from the user's favorites (no-op if absent). */
  remove(userId: string, productId: string): Promise<void>;
}
