import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { SellerAnalytics } from '../dto/seller-analytics.types';

export interface ISellerAnalyticsService {
  /** Sales analytics for the authenticated seller's own products. */
  getForUser(user: AuthenticatedUser): Promise<SellerAnalytics>;
}
