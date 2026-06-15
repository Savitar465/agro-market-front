import { Inject, Injectable } from '@nestjs/common';
import {
  AI_PROVIDER,
  PRODUCTS_SERVICE,
  RECOMMENDATIONS_REPOSITORY,
} from '../../common/tokens';
import { IProductsService } from '../../products/services/products.service.interface';
import { Product } from '../../products/entities/product.entity';
import { AiProvider } from '../ai/ai-provider.interface';
import { DemandQueryDto } from '../dto/demand-query.dto';
import {
  DemandAnalysis,
  EngineInfo,
  RecommendationItem,
  RecommendationResult,
  RecommendationStrategy,
} from '../dto/recommendation.types';
import {
  DemandRange,
  IRecommendationsRepository,
} from '../repositories/recommendations.repository.interface';
import {
  IRecommendationsService,
  RecommendationOptions,
} from './recommendations.service.interface';

/**
 * Signal weights for the "similar products" (content-based) strategy. They sum
 * to 1 so the resulting score lands in 0..1. Exposed for transparency — the
 * engine-info endpoint surfaces them verbatim.
 */
export const SIMILAR_WEIGHTS = {
  category: 0.5,
  price: 0.25,
  popularity: 0.15,
  rating: 0.1,
} as const;

/** Signal weights for the personalized hybrid engine (behavior-driven). */
export const HYBRID_WEIGHTS = {
  coPurchase: 0.5,
  category: 0.3,
  popularity: 0.2,
} as const;

@Injectable()
export class RecommendationsService implements IRecommendationsService {
  constructor(
    @Inject(RECOMMENDATIONS_REPOSITORY)
    private readonly repo: IRecommendationsRepository,
    @Inject(PRODUCTS_SERVICE)
    private readonly productsService: IProductsService,
    @Inject(AI_PROVIDER)
    private readonly ai: AiProvider,
  ) {}

  /* ----------------------- Feature 1: basic recs ------------------------ */

  async getPopular(opts: RecommendationOptions): Promise<RecommendationResult> {
    const { list, byId } = await this.publishedIndex();
    const items = await this.popularItems(list, byId, opts.limit);
    return this.finish('popular', items, opts, { audience: 'buyer' });
  }

  async getSimilar(
    productId: string,
    opts: RecommendationOptions,
  ): Promise<RecommendationResult> {
    // findOne throws 404 for a missing/unpublished product — desired behavior.
    const seed = await this.productsService.findOne(productId);
    const { list } = await this.publishedIndex();
    const units = await this.popularityIndex();
    const maxUnits = Math.max(1, ...units.values());

    const seedPrice = Number(seed.price) || 0;
    const seedCategory = (seed.category ?? '').toLowerCase();

    const items: RecommendationItem[] = [];
    for (const product of list) {
      if (product.id === seed.id) continue;

      const sameCategory =
        (product.category ?? '').toLowerCase() === seedCategory;
      const priceProx = this.priceProximity(
        seedPrice,
        Number(product.price) || 0,
      );
      const popularity = (units.get(product.id) ?? 0) / maxUnits;
      const ratingNorm = (Number(product.rating) || 0) / 5;

      const score =
        SIMILAR_WEIGHTS.category * (sameCategory ? 1 : 0) +
        SIMILAR_WEIGHTS.price * priceProx +
        SIMILAR_WEIGHTS.popularity * popularity +
        SIMILAR_WEIGHTS.rating * ratingNorm;

      if (score <= 0) continue;

      const reasons: string[] = [];
      if (sameCategory) reasons.push(`Misma categoría: ${seed.category}`);
      if (priceProx >= 0.7) reasons.push('Precio similar');
      if (units.get(product.id)) {
        reasons.push(`Popular: ${units.get(product.id)} uds vendidas`);
      }
      items.push({ product, score: round(score), reasons });
    }

    items.sort((a, b) => b.score - a.score);
    const top = items.slice(0, opts.limit);
    return this.finish('similar', top, opts, {
      audience: 'buyer',
      userSummary: `está viendo ${seed.name} (${seed.category})`,
    });
  }

  /* ---------------- Features 3 + 4: behavior + hybrid engine ------------- */

  async getForUser(
    userId: string,
    opts: RecommendationOptions,
  ): Promise<RecommendationResult> {
    const purchased = await this.repo.userPurchasedProductIds(userId);
    const { list, byId } = await this.publishedIndex();

    // Cold start: no purchase history yet — fall back to popular products.
    if (purchased.length === 0) {
      const items = await this.popularItems(list, byId, opts.limit);
      return this.finish('popular', items, opts, {
        audience: 'buyer',
        userSummary: 'aún no tiene historial de compras',
      });
    }

    const purchasedSet = new Set(purchased);
    const affinity = await this.repo.userCategoryAffinity(userId);
    const totalAffinity = Math.max(
      1,
      affinity.reduce((acc, a) => acc + a.units, 0),
    );
    const affinityShare = new Map(
      affinity.map((a) => [a.category.toLowerCase(), a.units / totalAffinity]),
    );

    const co = await this.repo.coPurchasedProducts(
      purchased,
      purchased,
      opts.limit * 4,
    );
    const coById = new Map(co.map((c) => [c.productId, c.score]));
    const maxCo = Math.max(1, ...coById.values());

    const units = await this.popularityIndex();
    const maxUnits = Math.max(1, ...units.values());

    const items: RecommendationItem[] = [];
    for (const product of list) {
      if (purchasedSet.has(product.id)) continue; // don't re-recommend owned

      const coScore = (coById.get(product.id) ?? 0) / maxCo;
      const catAffinity =
        affinityShare.get((product.category ?? '').toLowerCase()) ?? 0;
      const popularity = (units.get(product.id) ?? 0) / maxUnits;

      const score =
        HYBRID_WEIGHTS.coPurchase * coScore +
        HYBRID_WEIGHTS.category * catAffinity +
        HYBRID_WEIGHTS.popularity * popularity;

      if (score <= 0) continue;

      const reasons: string[] = [];
      if (coScore > 0) reasons.push('Comprado junto con tus productos');
      if (catAffinity > 0)
        reasons.push(`Compras seguido en ${product.category}`);
      if (popularity >= 0.5) reasons.push('Tendencia ahora');
      items.push({ product, score: round(score), reasons });
    }

    items.sort((a, b) => b.score - a.score);
    let top = items.slice(0, opts.limit);

    // Top up with popular products if behavior produced too few candidates.
    if (top.length < opts.limit) {
      top = this.topUp(top, await this.popularItems(list, byId, opts.limit));
      top = top.slice(0, opts.limit);
    }

    const topCategories = affinity.slice(0, 2).map((a) => a.category);
    return this.finish('hybrid', top, opts, {
      audience: 'buyer',
      userSummary: topCategories.length
        ? `suele comprar ${topCategories.join(' y ')}`
        : undefined,
    });
  }

  /* --------------------- Feature 2: demand analysis --------------------- */

  async getDemandAnalysis(query: DemandQueryDto): Promise<DemandAnalysis> {
    const range = this.toDateRange(query);
    const [topProducts, byCategory, trend] = await Promise.all([
      this.repo.productDemand(range, query.topLimit ?? 10),
      this.repo.categoryDemand(range),
      this.repo.demandTrend(range),
    ]);

    // Each order falls into exactly one month bucket, so summing the trend
    // gives correct, non-double-counted totals.
    const totals = trend.reduce(
      (acc, t) => ({
        unitsSold: acc.unitsSold + t.unitsSold,
        revenue: round(acc.revenue + t.revenue),
        orderCount: acc.orderCount + t.orderCount,
      }),
      { unitsSold: 0, revenue: 0, orderCount: 0 },
    );

    return {
      range: { from: query.from ?? null, to: query.to ?? null },
      topProducts,
      byCategory,
      trend,
      totals,
    };
  }

  /* ----------------------- Feature 5: engine info ----------------------- */

  getEngineInfo(): EngineInfo {
    return {
      signals: [
        {
          key: 'coPurchase',
          weight: HYBRID_WEIGHTS.coPurchase,
          description:
            'Filtrado colaborativo: productos comprados en las mismas órdenes que los del usuario.',
        },
        {
          key: 'categoryAffinity',
          weight: HYBRID_WEIGHTS.category,
          description: 'Afinidad por categoría según el historial del usuario.',
        },
        {
          key: 'popularity',
          weight: HYBRID_WEIGHTS.popularity,
          description: 'Demanda agregada (unidades vendidas) del catálogo.',
        },
        {
          key: 'contentSimilarity',
          weight: SIMILAR_WEIGHTS.category + SIMILAR_WEIGHTS.price,
          description:
            'Similitud de contenido (categoría + cercanía de precio) para "productos similares".',
        },
      ],
      strategies: {
        popular:
          'Más vendidos del catálogo (recomendación básica / cold start).',
        similar: 'Productos similares por contenido a uno dado.',
        behavior:
          'Filtrado colaborativo puro (comprado-junto-con) sobre el historial.',
        hybrid:
          'Motor que combina comportamiento + afinidad de categoría + popularidad.',
      },
      ai: {
        provider: this.ai.name,
        enabled: this.ai.isEnabled(),
        usedFor:
          'Capa de lenguaje natural: explicar las recomendaciones. El ranking NO depende del LLM.',
      },
    };
  }

  /* ------------------------------ Helpers ------------------------------- */

  /** All published products plus an id→product index. */
  private async publishedIndex(): Promise<{
    list: Product[];
    byId: Map<string, Product>;
  }> {
    const list = await this.productsService.findAll();
    return { list, byId: new Map(list.map((p) => [p.id, p])) };
  }

  /** Map of productId → total units sold (popularity signal). */
  private async popularityIndex(): Promise<Map<string, number>> {
    const demand = await this.repo.productDemand(undefined, 1000);
    return new Map(demand.map((d) => [d.productId, d.unitsSold]));
  }

  /** Best sellers as items, padded with featured products to reach `limit`. */
  private async popularItems(
    list: Product[],
    byId: Map<string, Product>,
    limit: number,
  ): Promise<RecommendationItem[]> {
    const demand = await this.repo.productDemand(
      undefined,
      Math.max(limit * 3, 30),
    );
    const maxUnits = Math.max(1, ...demand.map((d) => d.unitsSold));

    const items: RecommendationItem[] = [];
    for (const d of demand) {
      const product = byId.get(d.productId);
      if (!product) continue; // sold product no longer published
      items.push({
        product,
        score: round(d.unitsSold / maxUnits),
        reasons: [`Más vendido: ${d.unitsSold} uds`],
      });
      if (items.length >= limit) break;
    }
    return this.topUp(items, this.featuredItems(list)).slice(0, limit);
  }

  /** Featured (highest-rated) products as low-score filler items. */
  private featuredItems(list: Product[]): RecommendationItem[] {
    return [...list]
      .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
      .map((product) => ({
        product,
        score: round(((Number(product.rating) || 0) / 5) * 0.3),
        reasons: ['Producto destacado'],
      }));
  }

  /** Append `extra` items not already present in `base` (dedup by product id). */
  private topUp(
    base: RecommendationItem[],
    extra: RecommendationItem[],
  ): RecommendationItem[] {
    const seen = new Set(base.map((i) => i.product.id));
    for (const item of extra) {
      if (seen.has(item.product.id)) continue;
      seen.add(item.product.id);
      base.push(item);
    }
    return base;
  }

  /** 1 when prices match, decaying linearly to 0 as they diverge by 100%+. */
  private priceProximity(seedPrice: number, price: number): number {
    if (seedPrice <= 0) return 0;
    const diff = Math.abs(price - seedPrice) / seedPrice;
    return Math.max(0, 1 - Math.min(1, diff));
  }

  /** Attaches the AI explanation when requested, then returns the envelope. */
  private async finish(
    strategy: RecommendationStrategy,
    items: RecommendationItem[],
    opts: RecommendationOptions,
    ctx: { audience: 'buyer' | 'seller' | 'admin'; userSummary?: string },
  ): Promise<RecommendationResult> {
    const result: RecommendationResult = { strategy, items };
    if (opts.explain && items.length > 0) {
      result.explanation = await this.ai.explainRecommendations({
        strategy,
        audience: ctx.audience,
        userSummary: ctx.userSummary,
        products: items.map((i) => ({
          name: i.product.name,
          category: i.product.category,
          reasons: i.reasons,
        })),
      });
      result.explanationBy = this.ai.name;
    }
    return result;
  }

  /** Parses the request window; a date-only `to` covers the whole day. */
  private toDateRange(query: DemandQueryDto): DemandRange | undefined {
    if (!query.from && !query.to) return undefined;
    const range: DemandRange = {};
    if (query.from) range.from = new Date(query.from);
    if (query.to) {
      const to = new Date(query.to);
      if (/^\d{4}-\d{2}-\d{2}$/.test(query.to)) {
        to.setUTCHours(23, 59, 59, 999);
      }
      range.to = to;
    }
    return range;
  }
}

/** Round to 3 decimals to keep scores readable in API responses. */
function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
