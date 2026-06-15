import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecommendationsController } from './controller/recommendations.controller';
import { RecommendationsService } from './services/recommendations.service';
import { RecommendationsRepository } from './repositories/recommendations.repository';
import { GeminiAiProvider } from './ai/gemini.ai-provider';
import {
  AI_PROVIDER,
  RECOMMENDATIONS_REPOSITORY,
  RECOMMENDATIONS_SERVICE,
} from '../common/tokens';
import { OrderItem } from '../orders/entities/order-item.entity';
import { ProductsModule } from '../products/products.module';

@Module({
  // OrderItem repo backs the raw analytical queries; ProductsModule exports
  // PRODUCTS_SERVICE for the published catalog used by the engine.
  imports: [TypeOrmModule.forFeature([OrderItem]), ProductsModule],
  controllers: [RecommendationsController],
  providers: [
    { provide: RECOMMENDATIONS_SERVICE, useClass: RecommendationsService },
    {
      provide: RECOMMENDATIONS_REPOSITORY,
      useClass: RecommendationsRepository,
    },
    // Swap this binding to change LLM vendor; nothing else changes.
    { provide: AI_PROVIDER, useClass: GeminiAiProvider },
  ],
  exports: [RECOMMENDATIONS_SERVICE],
})
export class RecommendationsModule {}
