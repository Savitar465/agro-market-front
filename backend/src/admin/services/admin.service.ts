import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';
import { Order } from '../../orders/entities/order.entity';
import { Seller } from '../../sellers/entities/seller.entity';
import { Role } from '../../auth/rbac/role.enum';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import { ProductStatus } from '../../products/entities/product-status.enum';
import { IAdminService } from './admin.service.interface';
import { AdminOverview } from '../dto/admin-overview.types';

/** Order states that represent captured revenue (everything past payment). */
const PAID_STATUSES = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

const RECENT_LIMIT = 6;

@Injectable()
export class AdminService implements IAdminService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
    @InjectRepository(Seller)
    private readonly sellers: Repository<Seller>,
  ) {}

  async getOverview(): Promise<AdminOverview> {
    const [userStats, recentUsers] = await this.buildUserSection();
    const [productStats, recentProducts] = await this.buildProductSection();
    const [orderStats, recentOrders] = await this.buildOrderSection();
    const sellerTotal = await this.sellers.count();

    return {
      users: userStats,
      products: productStats,
      orders: orderStats,
      sellers: { total: sellerTotal },
      recentUsers,
      recentOrders,
      recentProducts,
    };
  }

  /** Every non-archived product across all sellers, any publication status. */
  findAllProducts(): Promise<Product[]> {
    return this.products.find({
      where: { isArchived: false },
      order: { createDateTime: 'DESC' },
      relations: ['seller'],
    });
  }

  private async buildUserSection(): Promise<
    [AdminOverview['users'], AdminOverview['recentUsers']]
  > {
    // The user base is small; one read covers both counts and the activity feed.
    const all = await this.users.find({ order: { createDateTime: 'DESC' } });
    const has = (u: User, role: Role) => (u.roles ?? []).includes(role);

    const stats = {
      total: all.length,
      active: all.filter((u) => u.isActive !== false).length,
      suspended: all.filter((u) => u.isActive === false).length,
      consumers: all.filter((u) => has(u, Role.User)).length,
      sellers: all.filter((u) => has(u, Role.Seller)).length,
      admins: all.filter((u) => has(u, Role.Admin)).length,
    };

    const recent = all.slice(0, RECENT_LIMIT).map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      roles: u.roles ?? [],
      isActive: u.isActive !== false,
      createDateTime: u.createDateTime,
    }));

    return [stats, recent];
  }

  private async buildProductSection(): Promise<
    [AdminOverview['products'], AdminOverview['recentProducts']]
  > {
    const base = { isArchived: false };
    const [total, published, suspended, recent] = await Promise.all([
      this.products.count({ where: base }),
      this.products.count({
        where: { ...base, status: ProductStatus.Published },
      }),
      this.products.count({
        where: { ...base, status: ProductStatus.Suspended },
      }),
      this.products.find({
        where: base,
        order: { createDateTime: 'DESC' },
        take: RECENT_LIMIT,
        relations: ['seller'],
      }),
    ]);

    const outOfStock = await this.products
      .createQueryBuilder('p')
      .where('p.isArchived = false')
      .andWhere('(p.stock IS NULL OR p.stock <= 0)')
      .getCount();

    const stats = { total, published, suspended, outOfStock };
    const recentProducts = recent.map((p) => ({
      id: p.id,
      name: p.name,
      status: p.status,
      price: Number(p.price) || 0,
      stock:
        p.stock === undefined || p.stock === null ? undefined : Number(p.stock),
      sellerName: p.seller?.name,
      createDateTime: p.createDateTime,
    }));

    return [stats, recentProducts];
  }

  private async buildOrderSection(): Promise<
    [AdminOverview['orders'], AdminOverview['recentOrders']]
  > {
    const total = await this.orders.count();

    const byStatus = Object.values(OrderStatus).reduce(
      (acc, status) => {
        acc[status] = 0;
        return acc;
      },
      {} as Record<OrderStatus, number>,
    );
    const grouped = await this.orders
      .createQueryBuilder('o')
      .select('o.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('o.status')
      .getRawMany<{ status: OrderStatus; count: string }>();
    for (const row of grouped) {
      byStatus[row.status] = Number(row.count) || 0;
    }

    const revenueRow = await this.orders
      .createQueryBuilder('o')
      .select('COALESCE(SUM(o.total), 0)', 'sum')
      .where('o.status IN (:...statuses)', { statuses: PAID_STATUSES })
      .getRawOne<{ sum: string }>();

    const recent = await this.orders
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.user', 'user')
      .orderBy('o.createDateTime', 'DESC')
      .take(RECENT_LIMIT)
      .getMany();

    const stats = {
      total,
      byStatus,
      revenue: Number(revenueRow?.sum) || 0,
    };
    const recentOrders = recent.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      total: Number(o.total) || 0,
      currency: o.currency,
      itemCount: o.itemCount,
      buyerName: o.user?.name,
      createDateTime: o.createDateTime,
    }));

    return [stats, recentOrders];
  }
}
