import { Product } from '../../products/entities/product.entity';
import { Seller } from '../../sellers/entities/seller.entity';
import { SellerVerificationStatus } from '../../sellers/entities/seller-verification-status.enum';
import {
  AdminOverview,
  AdminSellerRow,
  SellerInviteResult,
} from '../dto/admin-overview.types';
import { InviteSellerDto } from '../dto/invite-seller.dto';

export interface IAdminService {
  /** Platform-wide counts plus the most recent users, orders and products. */
  getOverview(): Promise<AdminOverview>;
  /** Every non-archived product across all sellers and statuses. */
  findAllProducts(): Promise<Product[]>;
  /** Every producer with verification state + product count (admin table). */
  findAllSellers(): Promise<AdminSellerRow[]>;
  /** Set a producer's verification state (admin approval workflow). */
  setSellerVerification(
    sellerId: string,
    status: SellerVerificationStatus,
  ): Promise<Seller>;
  /** Invite a producer: create a seller user account + profile (admin only). */
  inviteSeller(
    dto: InviteSellerDto,
    adminUserId: string,
  ): Promise<SellerInviteResult>;
}
