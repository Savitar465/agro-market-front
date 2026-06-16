import type { Product } from "@/data/products";
import type { SellerVerificationStatus } from "@/data/sellers";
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
  sellers: { total: number; verified: number; pending: number };
  monthly: AdminMonthly;
  recentUsers: AdminRecentUser[];
  recentOrders: AdminRecentOrder[];
  recentProducts: AdminRecentProduct[];
};

export type AdminMonthlyStat = {
  current: number;
  previous: number;
  /** Percentage change vs the previous month; null when there's no baseline. */
  deltaPct: number | null;
};

export type AdminMonthly = {
  gmv: AdminMonthlyStat;
  orders: AdminMonthlyStat;
  newBuyers: AdminMonthlyStat;
  newProducers: AdminMonthlyStat;
};

export type AdminSeller = {
  id: string;
  name: string;
  location?: string;
  region?: string;
  verificationStatus: SellerVerificationStatus;
  verifiedAt?: string | null;
  productCount: number;
  ownerName?: string;
  ownerEmail?: string;
  createDateTime?: string;
};

export type InviteSellerPayload = {
  name: string;
  username: string;
  email: string;
  location?: string;
  region?: string;
};

export type SellerInviteResult = {
  sellerId: string;
  user: { id: string; name: string; username: string; email: string };
  temporaryPassword: string;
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

/** Every producer with verification state + product count (admin table). */
export async function getAllSellers(): Promise<AdminSeller[]> {
  const response = await apiRequest<AdminSeller[]>(`${ADMIN_PATH}/sellers`, {
    method: "GET",
  });
  return response || [];
}

/** Approve / reject / reset a producer's verification (admin only). */
export async function setSellerVerification(
  sellerId: string,
  status: SellerVerificationStatus,
): Promise<void> {
  await apiRequest(`${ADMIN_PATH}/sellers/${sellerId}/verification`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

/** Invite a producer: creates a seller account + profile, returns its temp password. */
export async function inviteSeller(
  payload: InviteSellerPayload,
): Promise<SellerInviteResult> {
  return apiRequest<SellerInviteResult>(`${ADMIN_PATH}/sellers/invite`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
