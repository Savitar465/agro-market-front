import {
  CategoryDemand,
  DemandTrendPoint,
  ProductDemand,
} from '../dto/recommendation.types';

/** Inclusive bounds on the order creation date. */
export interface DemandRange {
  from?: Date;
  to?: Date;
}

/** A product co-purchased with a set of seed products. */
export interface CoPurchase {
  productId: string;
  /** Total units of this product bought in orders that also held a seed. */
  score: number;
  orderCount: number;
}

/** A category weighted by how much a single user has bought from it. */
export interface CategoryAffinity {
  category: string;
  units: number;
}

/**
 * Read-only analytical queries over the order history. These are the raw
 * "signals" the recommendation engine combines; they contain no business
 * logic beyond aggregation.
 */
export interface IRecommendationsRepository {
  /** Units/orders/revenue per product, best sellers first. */
  productDemand(range?: DemandRange, limit?: number): Promise<ProductDemand[]>;

  /** Demand rolled up by product category. */
  categoryDemand(range?: DemandRange): Promise<CategoryDemand[]>;

  /** Monthly demand trend, oldest bucket first. */
  demandTrend(range?: DemandRange): Promise<DemandTrendPoint[]>;

  /** Distinct product ids a given user has already purchased. */
  userPurchasedProductIds(userId: string): Promise<string[]>;

  /** Categories the user buys from, most-bought first. */
  userCategoryAffinity(userId: string): Promise<CategoryAffinity[]>;

  /**
   * Products frequently bought in the same order as `seedProductIds`,
   * excluding `excludeProductIds`. This is the collaborative-filtering signal.
   */
  coPurchasedProducts(
    seedProductIds: string[],
    excludeProductIds: string[],
    limit: number,
  ): Promise<CoPurchase[]>;
}
