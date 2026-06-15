import { Injectable, Logger } from '@nestjs/common';
import { configService } from '../../config/config.service';
import {
  AiProvider,
  RecommendationExplanationContext,
} from './ai-provider.interface';

/**
 * Google Gemini implementation of {@link AiProvider}.
 *
 * Talks to the Generative Language REST API directly with the global `fetch`
 * (Node >= 18), so it adds NO npm dependency. When no API key is configured it
 * transparently degrades to a deterministic, template-based explanation — the
 * recommendation engine keeps working with zero external setup.
 *
 * Docs: https://ai.google.dev/api/generate-content
 */
@Injectable()
export class GeminiAiProvider implements AiProvider {
  private readonly logger = new Logger(GeminiAiProvider.name);
  private readonly config = configService.getGeminiConfig();

  get name(): string {
    return this.config.mock ? 'mock' : 'gemini';
  }

  isEnabled(): boolean {
    return !this.config.mock;
  }

  async generateText(prompt: string): Promise<string> {
    if (this.config.mock) {
      // No key configured: signal the caller to use its fallback.
      return '';
    }

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/` +
      `${encodeURIComponent(this.config.model)}:generateContent` +
      `?key=${encodeURIComponent(this.config.apiKey)}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 256 },
        }),
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => '');
        this.logger.warn(
          `Gemini request failed (${res.status}): ${detail.slice(0, 200)}`,
        );
        return '';
      }

      const data = (await res.json()) as GeminiResponse;
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim();
      return text ?? '';
    } catch (err) {
      // Timeouts, network errors, malformed JSON — never propagate.
      this.logger.warn(
        `Gemini call errored: ${err instanceof Error ? err.message : err}`,
      );
      return '';
    } finally {
      clearTimeout(timeout);
    }
  }

  async explainRecommendations(
    ctx: RecommendationExplanationContext,
  ): Promise<string> {
    const text = await this.generateText(this.buildPrompt(ctx));
    // Empty => mock mode or a failed call: use the deterministic fallback.
    return text || this.buildFallback(ctx);
  }

  /** Crafts a tight, grounded prompt so the model only paraphrases our reasons. */
  private buildPrompt(ctx: RecommendationExplanationContext): string {
    const locale = ctx.locale ?? 'es';
    const audienceLabel =
      ctx.audience === 'seller'
        ? 'un productor/vendedor'
        : ctx.audience === 'admin'
          ? 'un administrador'
          : 'un comprador';

    const lines = ctx.products
      .map(
        (p, i) =>
          `${i + 1}. ${p.name} (${p.category}). Motivos: ${
            p.reasons.join('; ') || 'producto destacado'
          }`,
      )
      .join('\n');

    return [
      `Eres el asistente de un marketplace agrícola. Explica, para ${audienceLabel},`,
      `por qué se le recomiendan estos productos. Responde en idioma "${locale}".`,
      `Sé breve (2-3 frases), cercano y concreto. No inventes datos: básate SOLO`,
      `en los motivos dados. No uses viñetas ni markdown.`,
      ctx.userSummary ? `\nContexto del usuario: ${ctx.userSummary}.` : '',
      `\nProductos recomendados:\n${lines}`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  /**
   * Deterministic explanation used when no model is available. Keeps the API
   * contract identical (always returns a sentence) regardless of LLM state.
   */
  private buildFallback(ctx: RecommendationExplanationContext): string {
    const names = ctx.products.map((p) => p.name);
    const head =
      names.length === 0
        ? 'No hay recomendaciones disponibles por ahora.'
        : names.length === 1
          ? `Te recomendamos ${names[0]}`
          : `Te recomendamos ${names.slice(0, -1).join(', ')} y ${
              names[names.length - 1]
            }`;

    const why: Record<RecommendationExplanationContext['strategy'], string> = {
      popular: 'porque son los productos más vendidos del momento.',
      similar: 'porque son similares al producto que estás viendo.',
      behavior:
        'según tu historial de compras y lo que suelen comprar usuarios como tú.',
      hybrid:
        'combinando popularidad, tus gustos y productos comprados en conjunto.',
    };

    if (names.length === 0) return head;
    return `${head} ${why[ctx.strategy]}`;
  }
}

/** Minimal shape of the Gemini generateContent response we consume. */
interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
}
