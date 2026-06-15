import { DemandQueryDto } from '../dto/demand-query.dto';
import {
  DemandAnalysis,
  EngineInfo,
  RecommendationResult,
} from '../dto/recommendation.types';

export interface RecommendationOptions {
  limit: number;
  explain: boolean;
}

export interface IRecommendationsService {
  /** Feature 1 — basic recommendation: best-selling published products. */
  getPopular(opts: RecommendationOptions): Promise<RecommendationResult>;

  /** Feature 1 — basic recommendation: content-based "similar products". */
  getSimilar(
    productId: string,
    opts: RecommendationOptions,
  ): Promise<RecommendationResult>;

  /**
   * Features 3 + 4 — behavior-based, hybrid engine. Personalized list for a
   * signed-in user; transparently falls back to popular on cold start.
   */
  getForUser(
    userId: string,
    opts: RecommendationOptions,
  ): Promise<RecommendationResult>;

  /** Feature 2 — simple demand analysis (admin/seller). */
  getDemandAnalysis(query: DemandQueryDto): Promise<DemandAnalysis>;

  /** Feature 5 — self-describing metadata of the implemented AI. */
  getEngineInfo(): EngineInfo;
}
