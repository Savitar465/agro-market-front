import { Product } from '../../products/entities/product.entity';

export interface IFavoritesService {
  list(userId: string): Promise<Product[]>;
  listIds(userId: string): Promise<string[]>;
  add(userId: string, productId: string): Promise<{ productId: string }>;
  remove(userId: string, productId: string): Promise<{ productId: string }>;
}
