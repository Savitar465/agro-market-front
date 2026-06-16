import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ProductStatus } from '../entities/product-status.enum';

export class CreateProductDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  image: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  category: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rating?: number;

  @ApiProperty({
    required: false,
    description: 'Season label for the "De temporada" badge (e.g. "Verano").',
  })
  @IsOptional()
  @IsString()
  season?: string;

  @ApiProperty({
    required: false,
    description: 'Mark as a curated "Destacado de la semana" product.',
  })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiProperty({
    required: false,
    enum: ProductStatus,
    description: 'Publication status. Defaults to PUBLISHED.',
  })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiProperty({
    required: false,
    description:
      'Seller ID who owns this product. Ignored for non-admin users (derived from the authenticated seller).',
  })
  @IsOptional()
  @IsString()
  sellerId?: string;
}
