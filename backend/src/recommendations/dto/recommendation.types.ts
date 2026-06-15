import { Product } from '../../products/entities/product.entity';

/** A scored product plus the human-readable reasons behind its score. */
export interface RecommendationItem {
  product: Product;
  /** Final engine score, normalized to 0..1. */
  score: number;
  /** Deterministic, per-signal explanations, e.g. "Misma categoría: Frutas". */
  reasons: string[];
}

export type RecommendationStrategy =
  | 'popular'
  | 'similar'
  | 'behavior'
  | 'hybrid';

/** Standard envelope returned by every recommendation endpoint. */
export interface RecommendationResult {
  strategy: RecommendationStrategy;
  items: RecommendationItem[];
  /**
   * Natural-language summary produced by the AI layer (Gemini) when
   * `explain=true` is requested; otherwise omitted.
   */
  explanation?: string;
  /** Identifier of what generated the explanation: "gemini" | "mock" | undefined. */
  explanationBy?: string;
}

/* ----------------------------- Demand analysis ---------------------------- */

export interface ProductDemand {
  productId: string;
  unitsSold: number;
  orderCount: number;
  revenue: number;
  /** Current product name (null if the product row was deleted). */
  name: string | null;
  /** Current product category (null if the product row was deleted). */
  category: string | null;
}

export interface CategoryDemand {
  category: string;
  unitsSold: number;
  orderCount: number;
  revenue: number;
  productCount: number;
}

export interface DemandTrendPoint {
  /** Month bucket, formatted YYYY-MM. */
  period: string;
  unitsSold: number;
  revenue: number;
  orderCount: number;
}

export interface DemandAnalysis {
  /** Inclusive window the figures were computed over (echoes the request). */
  range: { from: string | null; to: string | null };
  topProducts: ProductDemand[];
  byCategory: CategoryDemand[];
  trend: DemandTrendPoint[];
  totals: { unitsSold: number; revenue: number; orderCount: number };
}

/* ------------------------------ Engine metadata --------------------------- */

/** Self-describing metadata about the implemented AI (powers feature 5). */
export interface EngineInfo {
  signals: Array<{ key: string; weight: number; description: string }>;
  strategies: Record<RecommendationStrategy, string>;
  ai: { provider: string; enabled: boolean; usedFor: string };
}
