import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { ObjectLiteral, Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';
import { Order } from '../../orders/entities/order.entity';
import { Seller } from '../../sellers/entities/seller.entity';
import { SellerVerificationStatus } from '../../sellers/entities/seller-verification-status.enum';
import { Role } from '../../auth/rbac/role.enum';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import { ProductStatus } from '../../products/entities/product-status.enum';
import { SELLERS_SERVICE, USERS_SERVICE } from '../../common/tokens';
import { IUsersService } from '../../users/services/users.service.interface';
import { ISellerService } from '../../sellers/services/sellers.service.interface';
import { IAdminService } from './admin.service.interface';
import {
  AdminMonthly,
  AdminMonthlyStat,
  AdminOverview,
  AdminSellerRow,
  SellerInviteResult,
} from '../dto/admin-overview.types';
import { InviteSellerDto } from '../dto/invite-seller.dto';

/** Builds a strong temporary password (upper + lower + digit + symbol). */
function generateTempPassword(): string {
  // hex gives lowercase letters + digits; the fixed affixes guarantee an
  // uppercase letter and a symbol so it passes strong-password policies.
  return `Ag${randomBytes(5).toString('hex')}!9`;
}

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
    @Inject(USERS_SERVICE)
    private readonly usersService: IUsersService,
    @Inject(SELLERS_SERVICE)
    private readonly sellersService: ISellerService,
  ) {}

  async getOverview(): Promise<AdminOverview> {
    const [userStats, recentUsers] = await this.buildUserSection();
    const [productStats, recentProducts] = await this.buildProductSection();
    const [orderStats, recentOrders] = await this.buildOrderSection();
    const [sellerTotal, sellerVerified, sellerPending] = await Promise.all([
      this.sellers.count(),
      this.sellers.count({
        where: { verificationStatus: SellerVerificationStatus.VERIFIED },
      }),
      this.sellers.count({
        where: { verificationStatus: SellerVerificationStatus.PENDING },
      }),
    ]);
    const monthly = await this.buildMonthlySection();

    return {
      users: userStats,
      products: productStats,
      orders: orderStats,
      sellers: {
        total: sellerTotal,
        verified: sellerVerified,
        pending: sellerPending,
      },
      monthly,
      recentUsers,
      recentOrders,
      recentProducts,
    };
  }

  /** GMV + orders + new buyers/producers this month, each with a MoM delta. */
  private async buildMonthlySection(): Promise<AdminMonthly> {
    const now = new Date();
    const startThis = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );
    const startPrev = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
    );
    const startNext = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
    );

    const [gmvCur, gmvPrev, ordCur, ordPrev, buyCur, buyPrev, proCur, proPrev] =
      await Promise.all([
        this.gmvBetween(startThis, startNext),
        this.gmvBetween(startPrev, startThis),
        this.countCreatedBetween(this.orders, 'o', startThis, startNext),
        this.countCreatedBetween(this.orders, 'o', startPrev, startThis),
        this.countNewBuyersBetween(startThis, startNext),
        this.countNewBuyersBetween(startPrev, startThis),
        this.countCreatedBetween(this.sellers, 's', startThis, startNext),
        this.countCreatedBetween(this.sellers, 's', startPrev, startThis),
      ]);

    return {
      gmv: this.toMonthlyStat(gmvCur, gmvPrev),
      orders: this.toMonthlyStat(ordCur, ordPrev),
      newBuyers: this.toMonthlyStat(buyCur, buyPrev),
      newProducers: this.toMonthlyStat(proCur, proPrev),
    };
  }

  private toMonthlyStat(current: number, previous: number): AdminMonthlyStat {
    // No baseline (previous = 0) → deltaPct is null so the UI shows "nuevo"
    // instead of a misleading +100%.
    const deltaPct =
      previous === 0
        ? null
        : Math.round(((current - previous) / previous) * 100);
    return { current, previous, deltaPct };
  }

  /** Captured revenue (paid+ orders) created within [from, to). */
  private async gmvBetween(from: Date, to: Date): Promise<number> {
    const row = await this.orders
      .createQueryBuilder('o')
      .select('COALESCE(SUM(o.total), 0)', 'sum')
      .where('o.status IN (:...statuses)', { statuses: PAID_STATUSES })
      .andWhere('o.createDateTime >= :from', { from })
      .andWhere('o.createDateTime < :to', { to })
      .getRawOne<{ sum: string }>();
    return Number(row?.sum) || 0;
  }

  private countCreatedBetween<T extends ObjectLiteral>(
    repo: Repository<T>,
    alias: string,
    from: Date,
    to: Date,
  ): Promise<number> {
    return repo
      .createQueryBuilder(alias)
      .where(`${alias}.createDateTime >= :from`, { from })
      .andWhere(`${alias}.createDateTime < :to`, { to })
      .getCount();
  }

  private countNewBuyersBetween(from: Date, to: Date): Promise<number> {
    return this.users
      .createQueryBuilder('u')
      .where('u.createDateTime >= :from', { from })
      .andWhere('u.createDateTime < :to', { to })
      .andWhere(':role = ANY(u.roles)', { role: Role.User })
      .getCount();
  }

  /** Every non-archived product across all sellers, any publication status. */
  findAllProducts(): Promise<Product[]> {
    return this.products.find({
      where: { isArchived: false },
      order: { createDateTime: 'DESC' },
      relations: ['seller'],
    });
  }

  async findAllSellers(): Promise<AdminSellerRow[]> {
    const sellers = await this.sellers.find({
      where: { isArchived: false },
      order: { createDateTime: 'DESC' },
      relations: ['user'],
    });

    // One grouped count keeps the product tally a single query for all sellers.
    const counts = await this.products
      .createQueryBuilder('p')
      .select('p.sellerId', 'sellerId')
      .addSelect('COUNT(*)', 'count')
      .where('p.isArchived = false')
      .andWhere('p.sellerId IS NOT NULL')
      .groupBy('p.sellerId')
      .getRawMany<{ sellerId: string; count: string }>();
    const countBySeller = new Map(
      counts.map((row) => [row.sellerId, Number(row.count) || 0]),
    );

    return sellers.map((seller) => ({
      id: seller.id,
      name: seller.name,
      location: seller.location,
      region: seller.region ?? undefined,
      verificationStatus: seller.verificationStatus,
      verifiedAt: seller.verifiedAt ?? null,
      productCount: countBySeller.get(seller.id) ?? 0,
      ownerName: seller.user?.name,
      ownerEmail: seller.user?.email,
      createDateTime: seller.createDateTime,
    }));
  }

  async setSellerVerification(
    sellerId: string,
    status: SellerVerificationStatus,
  ): Promise<Seller> {
    const seller = await this.sellers.findOne({
      where: { id: sellerId, isArchived: false },
    });
    if (!seller) {
      throw new NotFoundException(`Seller ${sellerId} not found`);
    }

    seller.verificationStatus = status;
    // Stamp the approval time only when actually approving; clear it otherwise.
    seller.verifiedAt =
      status === SellerVerificationStatus.VERIFIED ? new Date() : null;
    return this.sellers.save(seller);
  }

  async inviteSeller(
    dto: InviteSellerDto,
    adminUserId: string,
  ): Promise<SellerInviteResult> {
    const temporaryPassword = generateTempPassword();

    // Create the login account first (UsersService hashes the password and
    // rejects duplicate usernames), then the linked seller profile.
    const user = await this.usersService.create({
      name: dto.name,
      username: dto.username,
      email: dto.email,
      password: temporaryPassword,
      roles: [Role.User, Role.Seller],
    });

    const seller = await this.sellersService.create(
      {
        name: dto.name,
        location: dto.location,
        region: dto.region,
        userId: user.id,
      },
      adminUserId,
    );

    return {
      sellerId: seller.id,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
      temporaryPassword,
    };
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
