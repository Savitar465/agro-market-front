/** A single day's sales total for the weekly bar chart. */
export interface SellerSalesBar {
  /** Day bucket as YYYY-MM-DD (UTC). */
  date: string;
  total: number;
}

/** A top-selling product row for the "Más vendidos" list. */
export interface SellerBestSeller {
  productId: string | null;
  name: string;
  image: string | null;
  quantity: number;
  revenue: number;
}

/** Seller console "Resumen" analytics for the authenticated producer. */
export interface SellerAnalytics {
  /** Captured revenue over the last 7 days. */
  weekSales: number;
  /** Distinct orders received over the last 7 days. */
  newOrders: number;
  /** Average rating across the seller's products (null if none are rated). */
  rating: number | null;
  /** Number of published products. */
  activeProducts: number;
  /** Captured revenue so far this calendar month. */
  monthRevenue: number;
  /** Average order value (ticket medio) this month. */
  avgTicket: number;
  /** Revenue per day for the last 7 days (oldest first), zero-filled. */
  weeklyBars: SellerSalesBar[];
  /** Top products by units sold (captured orders). */
  bestSellers: SellerBestSeller[];
}
