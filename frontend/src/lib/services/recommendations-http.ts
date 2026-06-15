import type { Product } from "@/data/products";
import { apiRequest } from "@/lib/services/http-client";
import { normalizeProduct } from "@/lib/services/products-http";

const RECOMMENDATIONS_PATH = "/recommendations";

export type RecommendationStrategy =
  | "popular"
  | "similar"
  | "behavior"
  | "hybrid";

export type RecommendationItem = {
  product: Product;
  score: number;
  reasons: string[];
};

export type RecommendationResult = {
  strategy: RecommendationStrategy;
  items: RecommendationItem[];
  /** AI-generated explanation (only present when requested with explain). */
  explanation?: string;
  /** What produced the explanation: "gemini" | "mock". */
  explanationBy?: string;
};

type RawProduct = Parameters<typeof normalizeProduct>[0];

type ApiResult = {
  strategy: RecommendationStrategy;
  items: Array<{ product: RawProduct; score: number; reasons: string[] }>;
  explanation?: string;
  explanationBy?: string;
};

function normalizeResult(res: ApiResult): RecommendationResult {
  return {
    strategy: res.strategy,
    items: (res.items || []).map((item) => ({
      product: normalizeProduct(item.product),
      score: item.score,
      reasons: item.reasons || [],
    })),
    explanation: res.explanation,
    explanationBy: res.explanationBy,
  };
}

export type RecommendationOptions = {
  limit?: number;
  /** Ask the backend to attach a natural-language explanation (uses the LLM). */
  explain?: boolean;
};

/** Feature 1 — best sellers (works without auth; great for the homepage). */
export async function getPopularRecommendations(
  opts: RecommendationOptions = {},
): Promise<RecommendationResult> {
  const res = await apiRequest<ApiResult>(`${RECOMMENDATIONS_PATH}/popular`, {
    method: "GET",
    query: { limit: opts.limit, explain: opts.explain },
  });
  return normalizeResult(res);
}

/** Feature 1 — content-based "similar products" to a given one. */
export async function getSimilarProducts(
  productId: string,
  opts: RecommendationOptions = {},
): Promise<RecommendationResult> {
  const res = await apiRequest<ApiResult>(
    `${RECOMMENDATIONS_PATH}/products/${productId}/similar`,
    { method: "GET", query: { limit: opts.limit, explain: opts.explain } },
  );
  return normalizeResult(res);
}

/** Features 3 + 4 — personalized hybrid recommendations (requires auth). */
export async function getMyRecommendations(
  opts: RecommendationOptions = {},
): Promise<RecommendationResult> {
  const res = await apiRequest<ApiResult>(`${RECOMMENDATIONS_PATH}/for-me`, {
    method: "GET",
    query: { limit: opts.limit, explain: opts.explain },
  });
  return normalizeResult(res);
}

/* ------------------------- Demand analysis (feature 2) -------------------- */

export type ProductDemand = {
  productId: string;
  unitsSold: number;
  orderCount: number;
  revenue: number;
  name: string | null;
  category: string | null;
};

export type CategoryDemand = {
  category: string;
  unitsSold: number;
  orderCount: number;
  revenue: number;
  productCount: number;
};

export type DemandTrendPoint = {
  period: string;
  unitsSold: number;
  revenue: number;
  orderCount: number;
};

export type DemandAnalysis = {
  range: { from: string | null; to: string | null };
  topProducts: ProductDemand[];
  byCategory: CategoryDemand[];
  trend: DemandTrendPoint[];
  totals: { unitsSold: number; revenue: number; orderCount: number };
};

export type DemandParams = { from?: string; to?: string; topLimit?: number };

/** Feature 2 — simple demand analysis (admin/seller only). */
export function getDemandAnalysis(
  params: DemandParams = {},
): Promise<DemandAnalysis> {
  return apiRequest<DemandAnalysis>(`${RECOMMENDATIONS_PATH}/demand`, {
    method: "GET",
    query: { from: params.from, to: params.to, topLimit: params.topLimit },
  });
}

/* --------------------------- Engine info (feature 5) --------------------- */

export type EngineInfo = {
  signals: Array<{ key: string; weight: number; description: string }>;
  strategies: Record<RecommendationStrategy, string>;
  ai: { provider: string; enabled: boolean; usedFor: string };
};

/** Feature 5 — technical metadata of the implemented AI. */
export function getEngineInfo(): Promise<EngineInfo> {
  return apiRequest<EngineInfo>(`${RECOMMENDATIONS_PATH}/engine`, {
    method: "GET",
  });
}
