import { Role } from '../../auth/rbac/role.enum';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import { ProductStatus } from '../../products/entities/product-status.enum';
import { SellerVerificationStatus } from '../../sellers/entities/seller-verification-status.enum';

/** Aggregate counts and recent activity powering the admin dashboard. */
export interface AdminOverview {
  users: {
    total: number;
    active: number;
    suspended: number;
    consumers: number;
    sellers: number;
    admins: number;
  };
  products: {
    total: number;
    published: number;
    suspended: number;
    outOfStock: number;
  };
  orders: {
    total: number;
    byStatus: Record<OrderStatus, number>;
    /** Gross revenue of every order that has been paid (any post-payment state). */
    revenue: number;
  };
  sellers: {
    total: number;
    verified: number;
    pending: number;
  };
  /** This-month vs last-month KPIs with growth deltas. */
  monthly: AdminMonthly;
  recentUsers: AdminRecentUser[];
  recentOrders: AdminRecentOrder[];
  recentProducts: AdminRecentProduct[];
}

/** A this-month / last-month pair with the percentage change between them. */
export interface AdminMonthlyStat {
  current: number;
  previous: number;
  /** Percentage change vs the previous month; null when there's no baseline. */
  deltaPct: number | null;
}

export interface AdminMonthly {
  /** Gross merchandise value (captured revenue) booked this month. */
  gmv: AdminMonthlyStat;
  orders: AdminMonthlyStat;
  newBuyers: AdminMonthlyStat;
  newProducers: AdminMonthlyStat;
}

/** Result of inviting a producer: the new account plus its temp password. */
export interface SellerInviteResult {
  sellerId: string;
  user: {
    id: string;
    name: string;
    username: string;
    email: string;
  };
  /** Plaintext temporary password — shown once to the inviting admin. */
  temporaryPassword: string;
}

/** A producer row for the admin verification/management table. */
export interface AdminSellerRow {
  id: string;
  name: string;
  location?: string;
  region?: string;
  verificationStatus: SellerVerificationStatus;
  verifiedAt?: Date | null;
  productCount: number;
  ownerName?: string;
  ownerEmail?: string;
  createDateTime?: Date;
}

export interface AdminRecentUser {
  id: string;
  name: string;
  username: string;
  email: string;
  roles: Role[];
  isActive: boolean;
  createDateTime?: Date;
}

export interface AdminRecentOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  currency: string;
  itemCount: number;
  buyerName?: string;
  createDateTime?: Date;
}

export interface AdminRecentProduct {
  id: string;
  name: string;
  status: ProductStatus;
  price: number;
  stock?: number;
  sellerName?: string;
  createDateTime?: Date;
}
