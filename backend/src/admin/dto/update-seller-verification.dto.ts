import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { SellerVerificationStatus } from '../../sellers/entities/seller-verification-status.enum';

export class UpdateSellerVerificationDto {
  @ApiProperty({
    enum: SellerVerificationStatus,
    description: 'New verification state for the producer.',
  })
  @IsEnum(SellerVerificationStatus)
  status: SellerVerificationStatus;
}
