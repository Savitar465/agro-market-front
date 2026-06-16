import { ApiProperty } from '@nestjs/swagger';
import {
  IsAlphanumeric,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

/**
 * Admin "invitar productor" payload. Creates a seller user account + profile in
 * one step; the backend generates a temporary password to hand to the producer
 * (no email infrastructure, so credentials are returned to the inviting admin).
 */
export class InviteSellerDto {
  @ApiProperty({ description: 'Display name of the producer / farm' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: 'Login username (alphanumeric)' })
  @IsNotEmpty()
  @IsAlphanumeric()
  username: string;

  @ApiProperty({ description: 'Contact email for the producer account' })
  @IsEmail()
  email: string;

  @ApiProperty({ required: false, description: 'City / location line' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false, description: 'Region / department' })
  @IsOptional()
  @IsString()
  region?: string;
}
