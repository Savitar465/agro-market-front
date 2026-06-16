import { apiRequest } from "@/lib/services/http-client";
import type { ShippingDetails } from "@/lib/services/payments-http";

const ORDERS_PATH = "/orders";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELED";

export type OrderItemResponse = {
  id: string;
  productId: string | null;
  sellerId: string | null;
  productName: string;
  unit?: string | null;
  image?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
};

export type OrderResponse = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  total: number;
  currency: string;
  itemCount: number;
  shipping?: ShippingDetails | null;
  paidAt?: string | null;
  estimatedDeliveryAt?: string | null;
  createDateTime?: string;
  items?: OrderItemResponse[];
  user?: { id: string; name?: string; email?: string };
};

export type OrderDateFilter = {
  /** YYYY-MM-DD; only orders created on or after this local date. */
  from?: string;
  /** YYYY-MM-DD; only orders created on or before this local date. */
  to?: string;
};

// The backend filters on exact timestamps, so the selected local days are
// converted to ISO instants covering the full day in the user's timezone.
function dateFilterQuery(filter?: OrderDateFilter) {
  return {
    from: filter?.from
      ? new Date(`${filter.from}T00:00:00`).toISOString()
      : undefined,
    to: filter?.to
      ? new Date(`${filter.to}T23:59:59.999`).toISOString()
      : undefined,
  };
}

/** Buyer order history, newest first. */
export async function getMyOrders(
  filter?: OrderDateFilter,
): Promise<OrderResponse[]> {
  return apiRequest<OrderResponse[]>(ORDERS_PATH, {
    method: "GET",
    query: dateFilterQuery(filter),
  });
}

/** A single order (status + confirmation details). */
export async function getOrder(orderId: string): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`${ORDERS_PATH}/${orderId}`, {
    method: "GET",
  });
}

/** Incoming orders for the authenticated seller (admin: all orders). */
export async function getSalesOrders(
  filter?: OrderDateFilter,
): Promise<OrderResponse[]> {
  return apiRequest<OrderResponse[]>(`${ORDERS_PATH}/sales`, {
    method: "GET",
    query: dateFilterQuery(filter),
  });
}

export type SellerSalesBar = { date: string; total: number };

export type SellerBestSeller = {
  productId: string | null;
  name: string;
  image: string | null;
  quantity: number;
  revenue: number;
};

export type SellerAnalytics = {
  weekSales: number;
  newOrders: number;
  rating: number | null;
  activeProducts: number;
  monthRevenue: number;
  avgTicket: number;
  weeklyBars: SellerSalesBar[];
  bestSellers: SellerBestSeller[];
};

/** Sales analytics ("Resumen") for the authenticated seller. */
export async function getSellerAnalytics(): Promise<SellerAnalytics> {
  return apiRequest<SellerAnalytics>(`${ORDERS_PATH}/sales/analytics`, {
    method: "GET",
  });
}

/** Advances an order's fulfillment status (seller/admin). */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`${ORDERS_PATH}/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Pago pendiente",
  PAID: "Pagado",
  PROCESSING: "En preparación",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELED: "Cancelado",
};

export function orderStatusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status] ?? status;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800",
  PAID: "bg-emerald-100 text-emerald-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELED: "bg-red-100 text-red-800",
};

export function orderStatusStyle(status: OrderStatus): string {
  return STATUS_STYLES[status] ?? "bg-gray-100 text-gray-800";
}

/**
 * Token-based color pair (`color` / `background`) for the AgroMarket `Badge`
 * pill. Green for success states, accent for pending/preparing, blue-ish for
 * shipped, muted for delivered, danger for canceled.
 */
const STATUS_COLORS: Record<
  OrderStatus,
  { color: string; background: string }
> = {
  PENDING_PAYMENT: { color: "var(--accent-ink)", background: "var(--accent)" },
  PAID: { color: "var(--primary)", background: "var(--primary-soft)" },
  PROCESSING: { color: "var(--accent-ink)", background: "var(--accent)" },
  SHIPPED: {
    color: "oklch(45% 0.12 250)",
    background: "oklch(94% 0.04 250)",
  },
  DELIVERED: { color: "var(--muted)", background: "var(--surface-2)" },
  CANCELED: { color: "var(--danger)", background: "oklch(95% 0.05 28)" },
};

export function orderStatusColors(status: OrderStatus): {
  color: string;
  background: string;
} {
  return (
    STATUS_COLORS[status] ?? {
      color: "var(--muted)",
      background: "var(--surface-2)",
    }
  );
}

/** The status a seller/admin may advance to next (UI affordance). */
export function nextSellerStatuses(status: OrderStatus): OrderStatus[] {
  switch (status) {
    case "PAID":
      return ["PROCESSING", "CANCELED"];
    case "PROCESSING":
      return ["SHIPPED", "CANCELED"];
    case "SHIPPED":
      return ["DELIVERED"];
    default:
      return [];
  }
}
