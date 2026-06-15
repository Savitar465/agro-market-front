/**
 * Swappable AI provider abstraction.
 *
 * The recommendation ENGINE (scoring, ranking, demand analysis) is pure
 * SQL + arithmetic and does not depend on any LLM. The LLM is used only for the
 * "natural-language layer": turning the engine's deterministic reasons into a
 * friendly explanation for the user.
 *
 * Keeping this behind an interface means the provider (Gemini today) can be
 * swapped for another vendor — or for embeddings-based similarity later —
 * without touching the engine. Bind a different implementation to the
 * AI_PROVIDER token in RecommendationsModule and nothing else changes.
 */

/** A single recommended product as seen by the explanation layer. */
export interface ExplainProduct {
  name: string;
  category: string;
  /** Deterministic, machine-generated reasons produced by the engine. */
  reasons: string[];
}

/** Everything the LLM needs to explain a recommendation set. */
export interface RecommendationExplanationContext {
  /** Which engine strategy produced the list. */
  strategy: 'popular' | 'similar' | 'behavior' | 'hybrid';
  /** Who is reading the explanation (changes the tone/wording). */
  audience: 'buyer' | 'seller' | 'admin';
  /** Short human summary of the user's taste, e.g. "suele comprar Frutas". */
  userSummary?: string;
  /** The recommended products with their engine reasons. */
  products: ExplainProduct[];
  /** Output language. Defaults to Spanish. */
  locale?: string;
}

export interface AiProvider {
  /** Stable identifier of the active provider, e.g. "gemini" or "mock". */
  readonly name: string;

  /**
   * Whether a real model is reachable (an API key is configured). When false
   * the provider still works but returns deterministic, template-based text.
   */
  isEnabled(): boolean;

  /** Low-level text generation. Returns plain text. */
  generateText(prompt: string): Promise<string>;

  /**
   * Turn an engine recommendation set into a short, friendly explanation.
   * MUST NEVER throw: on any error it falls back to a deterministic summary so
   * a failing/absent LLM can never break the recommendation endpoint.
   */
  explainRecommendations(
    context: RecommendationExplanationContext,
  ): Promise<string>;
}
