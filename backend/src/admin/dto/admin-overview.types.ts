import { Role } from '../../auth/rbac/role.enum';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import { ProductStatus } from '../../products/entities/product-status.enum';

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
  };
  recentUsers: AdminRecentUser[];
  recentOrders: AdminRecentOrder[];
  recentProducts: AdminRecentProduct[];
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
