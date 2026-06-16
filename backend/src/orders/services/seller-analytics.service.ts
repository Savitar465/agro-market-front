import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SELLERS_SERVICE } from '../../common/tokens';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { Product } from '../../products/entities/product.entity';
import { ProductStatus } from '../../products/entities/product-status.enum';
import { ISellerService } from '../../sellers/services/sellers.service.interface';
import { OrderItem } from '../entities/order-item.entity';
import { OrderStatus } from '../entities/order-status.enum';
import {
  SellerAnalytics,
  SellerBestSeller,
  SellerSalesBar,
} from '../dto/seller-analytics.types';
import { ISellerAnalyticsService } from './seller-analytics.service.interface';

/** Order states that represent captured revenue (everything past payment). */
const PAID_STATUSES = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class SellerAnalyticsService implements ISellerAnalyticsService {
  constructor(
    @InjectRepository(OrderItem)
    private readonly itemRepo: Repository<OrderItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @Inject(SELLERS_SERVICE)
    private readonly sellersService: ISellerService,
  ) {}

  async getForUser(user: AuthenticatedUser): Promise<SellerAnalytics> {
    const seller = await this.sellersService.findByUserId(user.sub);
    if (!seller) {
      throw new ForbiddenException(
        'You need a seller profile to view sales analytics',
      );
    }
    const sellerId = seller.id;

    const now = new Date();
    // 7-day window covers today + the previous 6 full days.
    const weekStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
        6 * DAY_MS,
    );
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );

    const [week, month, weeklyBars, bestSellers, rating, activeProducts] =
      await Promise.all([
        this.sumAndOrders(sellerId, weekStart),
        this.sumAndOrders(sellerId, monthStart),
        this.weeklyBars(sellerId, weekStart),
        this.bestSellers(sellerId),
        this.averageRating(sellerId),
        this.activeProducts(sellerId),
      ]);

    const avgTicket = month.orders > 0 ? month.revenue / month.orders : 0;

    return {
      weekSales: week.revenue,
      newOrders: week.orders,
      rating,
      activeProducts,
      monthRevenue: month.revenue,
      avgTicket: Math.round(avgTicket * 100) / 100,
      weeklyBars,
      bestSellers,
    };
  }

  /** Captured revenue + distinct order count for the seller since `from`. */
  private async sumAndOrders(
    sellerId: string,
    from: Date,
  ): Promise<{ revenue: number; orders: number }> {
    const row = await this.itemRepo
      .createQueryBuilder('i')
      .innerJoin('i.order', 'o')
      .select('COALESCE(SUM(i.totalPrice), 0)', 'revenue')
      .addSelect('COUNT(DISTINCT o.id)', 'orders')
      .where('i.sellerId = :sellerId', { sellerId })
      .andWhere('o.status IN (:...statuses)', { statuses: PAID_STATUSES })
      .andWhere('o.createDateTime >= :from', { from })
      .getRawOne<{ revenue: string; orders: string }>();
    return {
      revenue: Number(row?.revenue) || 0,
      orders: Number(row?.orders) || 0,
    };
  }

  private async weeklyBars(
    sellerId: string,
    weekStart: Date,
  ): Promise<SellerSalesBar[]> {
    const rows = await this.itemRepo
      .createQueryBuilder('i')
      .innerJoin('i.order', 'o')
      .select(
        "to_char(date_trunc('day', o.createDateTime AT TIME ZONE 'UTC'), 'YYYY-MM-DD')",
        'day',
      )
      .addSelect('COALESCE(SUM(i.totalPrice), 0)', 'total')
      .where('i.sellerId = :sellerId', { sellerId })
      .andWhere('o.status IN (:...statuses)', { statuses: PAID_STATUSES })
      .andWhere('o.createDateTime >= :from', { from: weekStart })
      .groupBy('day')
      .getRawMany<{ day: string; total: string }>();

    const totalsByDay = new Map(
      rows.map((row) => [row.day, Number(row.total) || 0]),
    );

    // Emit exactly 7 buckets (oldest first), zero-filling days with no sales.
    const bars: SellerSalesBar[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart.getTime() + i * DAY_MS)
        .toISOString()
        .slice(0, 10);
      bars.push({ date, total: totalsByDay.get(date) ?? 0 });
    }
    return bars;
  }

  private async bestSellers(sellerId: string): Promise<SellerBestSeller[]> {
    const rows = await this.itemRepo
      .createQueryBuilder('i')
      .innerJoin('i.order', 'o')
      .select('i.productId', 'productId')
      .addSelect('i.productName', 'name')
      .addSelect('MAX(i.image)', 'image')
      .addSelect('SUM(i.quantity)', 'quantity')
      .addSelect('SUM(i.totalPrice)', 'revenue')
      .where('i.sellerId = :sellerId', { sellerId })
      .andWhere('o.status IN (:...statuses)', { statuses: PAID_STATUSES })
      .groupBy('i.productId')
      .addGroupBy('i.productName')
      .orderBy('SUM(i.quantity)', 'DESC')
      .limit(5)
      .getRawMany<{
        productId: string | null;
        name: string;
        image: string | null;
        quantity: string;
        revenue: string;
      }>();

    return rows.map((row) => ({
      productId: row.productId,
      name: row.name,
      image: row.image,
      quantity: Number(row.quantity) || 0,
      revenue: Number(row.revenue) || 0,
    }));
  }

  private async averageRating(sellerId: string): Promise<number | null> {
    const row = await this.productRepo
      .createQueryBuilder('p')
      .select('AVG(p.rating)', 'avg')
      .where('p.sellerId = :sellerId', { sellerId })
      .andWhere('p.isArchived = false')
      .andWhere('p.rating IS NOT NULL')
      .getRawOne<{ avg: string | null }>();
    if (!row?.avg) return null;
    return Math.round(Number(row.avg) * 10) / 10;
  }

  private activeProducts(sellerId: string): Promise<number> {
    return this.productRepo.count({
      where: {
        sellerId,
        status: ProductStatus.Published,
        isActive: true,
        isArchived: false,
      },
    });
  }
}
