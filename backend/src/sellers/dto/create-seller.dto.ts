import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CoordsDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  lat: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  lng: number;
}

export class CreateSellerDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false, description: 'Region / department' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiProperty({ required: false, description: '"Nuestra historia" copy' })
  @IsOptional()
  @IsString()
  story?: string;

  @ApiProperty({
    required: false,
    type: [String],
    description: 'Growing practices',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  practices?: string[];

  @ApiProperty({
    required: false,
    type: [String],
    description: 'Descriptive tags',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ required: false, description: 'Year the farm was founded' })
  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(2100)
  since?: number;

  @ApiProperty({
    type: 'string',
    required: false,
    description: 'User ID who owns this seller profile',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({
    type: 'object',
    properties: {
      lat: { type: 'number' },
      lng: { type: 'number' },
    },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CoordsDto)
  coords?: CoordsDto;
}
