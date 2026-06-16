import type { Product } from "@/data/products";
import type { Role } from "@/lib/services/auth-http";
import { apiRequest } from "@/lib/services/http-client";
import type { OrderStatus } from "@/lib/services/orders-http";
import { normalizeProduct } from "@/lib/services/products-http";

const ADMIN_PATH = "/admin";

export type AdminOverview = {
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
    revenue: number;
  };
  sellers: { total: number };
  recentUsers: AdminRecentUser[];
  recentOrders: AdminRecentOrder[];
  recentProducts: AdminRecentProduct[];
};

export type AdminRecentUser = {
  id: string;
  name: string;
  username: string;
  email: string;
  roles: Role[];
  isActive: boolean;
  createDateTime?: string;
};

export type AdminRecentOrder = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  currency: string;
  itemCount: number;
  buyerName?: string;
  createDateTime?: string;
};

export type AdminRecentProduct = {
  id: string;
  name: string;
  status: "PUBLISHED" | "SUSPENDED";
  price: number;
  stock?: number;
  sellerName?: string;
  createDateTime?: string;
};

/** Aggregate stats + recent activity for the admin dashboard. */
export function getAdminOverview(): Promise<AdminOverview> {
  return apiRequest<AdminOverview>(`${ADMIN_PATH}/overview`, { method: "GET" });
}

/** Every product across all sellers and statuses (admin product management). */
export async function getAllProducts(): Promise<Product[]> {
  const response = await apiRequest<unknown[]>(`${ADMIN_PATH}/products`, {
    method: "GET",
  });
  return (response || []).map((raw) => normalizeProduct(raw as never));
}
