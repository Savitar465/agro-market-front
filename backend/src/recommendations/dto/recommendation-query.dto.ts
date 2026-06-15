import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, Max, Min } from 'class-validator';

/** Shared query for the product-facing recommendation endpoints. */
export class RecommendationQueryDto {
  @ApiPropertyOptional({
    description: 'How many products to return.',
    default: 8,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 8;

  @ApiPropertyOptional({
    description:
      'When true, attach an AI-generated natural-language explanation ' +
      '(uses the configured LLM; falls back to a template in mock mode).',
    default: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  explain?: boolean = false;
}
