import { Product } from '../../products/entities/product.entity';
import { AdminOverview } from '../dto/admin-overview.types';

export interface IAdminService {
  /** Platform-wide counts plus the most recent users, orders and products. */
  getOverview(): Promise<AdminOverview>;
  /** Every non-archived product across all sellers and statuses. */
  findAllProducts(): Promise<Product[]>;
}
