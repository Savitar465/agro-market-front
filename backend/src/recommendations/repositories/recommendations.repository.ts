import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import {
  CategoryDemand,
  DemandTrendPoint,
  ProductDemand,
} from '../dto/recommendation.types';
import {
  CategoryAffinity,
  CoPurchase,
  DemandRange,
  IRecommendationsRepository,
} from './recommendations.repository.interface';

/**
 * Statuses that count as a real, completed sale. Pending and canceled orders
 * are ignored so the signals reflect actual demand, not abandoned carts.
 */
const SOLD_STATUSES: OrderStatus[] = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

@Injectable()
export class RecommendationsRepository implements IRecommendationsRepository {
  constructor(
    // We query through the OrderItem repository purely to reuse its connection;
    // all reads below are raw, read-only aggregations.
    @InjectRepository(OrderItem)
    private readonly itemRepo: Repository<OrderItem>,
  ) {}

  productDemand(range?: DemandRange, limit = 50): Promise<ProductDemand[]> {
    const params: unknown[] = [SOLD_STATUSES];
    const where = this.rangeClause(range, params);
    params.push(limit);

    return this.raw<ProductDemand>(
      `SELECT oi."productId"            AS "productId",
              SUM(oi.quantity)::int     AS "unitsSold",
              COUNT(DISTINCT oi."orderId")::int AS "orderCount",
              SUM(oi."totalPrice")::float8     AS revenue,
              MAX(p.name)               AS name,
              MAX(p.category)           AS category
         FROM order_item oi
         JOIN "order" o   ON o.id = oi."orderId"
         LEFT JOIN product p ON p.id = oi."productId"
        WHERE o.status::text = ANY($1)
          AND oi."productId" IS NOT NULL${where}
        GROUP BY oi."productId"
        ORDER BY "unitsSold" DESC
        LIMIT $${params.length}`,
      params,
    );
  }

  categoryDemand(range?: DemandRange): Promise<CategoryDemand[]> {
    const params: unknown[] = [SOLD_STATUSES];
    const where = this.rangeClause(range, params);

    return this.raw<CategoryDemand>(
      `SELECT p.category               AS category,
              SUM(oi.quantity)::int    AS "unitsSold",
              COUNT(DISTINCT oi."orderId")::int  AS "orderCount",
              SUM(oi."totalPrice")::float8       AS revenue,
              COUNT(DISTINCT oi."productId")::int AS "productCount"
         FROM order_item oi
         JOIN "order" o   ON o.id = oi."orderId"
         JOIN product p   ON p.id = oi."productId"
        WHERE o.status::text = ANY($1)${where}
        GROUP BY p.category
        ORDER BY "unitsSold" DESC`,
      params,
    );
  }

  demandTrend(range?: DemandRange): Promise<DemandTrendPoint[]> {
    const params: unknown[] = [SOLD_STATUSES];
    const where = this.rangeClause(range, params);

    return this.raw<DemandTrendPoint>(
      `SELECT to_char(date_trunc('month', o."createDateTime"), 'YYYY-MM') AS period,
              SUM(oi.quantity)::int          AS "unitsSold",
              SUM(oi."totalPrice")::float8   AS revenue,
              COUNT(DISTINCT o.id)::int      AS "orderCount"
         FROM order_item oi
         JOIN "order" o ON o.id = oi."orderId"
        WHERE o.status::text = ANY($1)${where}
        GROUP BY 1
        ORDER BY 1 ASC`,
      params,
    );
  }

  async userPurchasedProductIds(userId: string): Promise<string[]> {
    const rows = await this.raw<{ productId: string }>(
      `SELECT DISTINCT oi."productId" AS "productId"
         FROM order_item oi
         JOIN "order" o ON o.id = oi."orderId"
        WHERE o."userId" = $1
          AND o.status::text = ANY($2)
          AND oi."productId" IS NOT NULL`,
      [userId, SOLD_STATUSES],
    );
    return rows.map((r) => r.productId);
  }

  userCategoryAffinity(userId: string): Promise<CategoryAffinity[]> {
    return this.raw<CategoryAffinity>(
      `SELECT p.category            AS category,
              SUM(oi.quantity)::int AS units
         FROM order_item oi
         JOIN "order" o ON o.id = oi."orderId"
         JOIN product p ON p.id = oi."productId"
        WHERE o."userId" = $1
          AND o.status::text = ANY($2)
        GROUP BY p.category
        ORDER BY units DESC`,
      [userId, SOLD_STATUSES],
    );
  }

  coPurchasedProducts(
    seedProductIds: string[],
    excludeProductIds: string[],
    limit: number,
  ): Promise<CoPurchase[]> {
    if (seedProductIds.length === 0) {
      return Promise.resolve([]);
    }
    // A valid-but-unused UUID keeps the ::uuid[] cast happy when nothing is
    // excluded (an empty '' would fail to cast to uuid).
    const exclude = excludeProductIds.length
      ? excludeProductIds
      : ['00000000-0000-0000-0000-000000000000'];

    return this.raw<CoPurchase>(
      `SELECT oi2."productId"           AS "productId",
              SUM(oi2.quantity)::int    AS score,
              COUNT(DISTINCT oi2."orderId")::int AS "orderCount"
         FROM order_item oi1
         JOIN order_item oi2
           ON oi2."orderId" = oi1."orderId"
          AND oi2."productId" <> oi1."productId"
         JOIN "order" o ON o.id = oi1."orderId"
        WHERE oi1."productId" = ANY($1::uuid[])
          AND o.status::text = ANY($2)
          AND oi2."productId" IS NOT NULL
          AND NOT (oi2."productId" = ANY($3::uuid[]))
        GROUP BY oi2."productId"
        ORDER BY score DESC
        LIMIT $4`,
      [seedProductIds, SOLD_STATUSES, exclude, limit],
    );
  }

  /**
   * Thin, typed wrapper around the raw SQL runner. TypeORM's `query` returns
   * `any`; callers pass the row shape so the rest of the module stays type-safe.
   */
  private raw<T>(sql: string, params: unknown[]): Promise<T[]> {
    return this.itemRepo.query<T[]>(sql, params);
  }

  /**
   * Appends ` AND o."createDateTime" >= $n [AND ... <= $m]` to a query and
   * pushes the bound values onto `params`, keeping positional placeholders in
   * sync. Returns the SQL fragment (empty when no range given).
   */
  private rangeClause(
    range: DemandRange | undefined,
    params: unknown[],
  ): string {
    let clause = '';
    if (range?.from) {
      params.push(range.from);
      clause += ` AND o."createDateTime" >= $${params.length}`;
    }
    if (range?.to) {
      params.push(range.to);
      clause += ` AND o."createDateTime" <= $${params.length}`;
    }
    return clause;
  }
}
