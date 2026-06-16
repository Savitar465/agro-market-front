import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { CreateReviewDto } from '../dto/create-review.dto';
import { MyReviewResponse, ProductReviewsResponse } from '../dto/review.types';

export interface IReviewsService {
  /** Public: summary + list of reviews for a product. */
  listForProduct(productId: string): Promise<ProductReviewsResponse>;
  /** Public: summary + list of reviews across a producer's products. */
  listForSeller(sellerId: string): Promise<ProductReviewsResponse>;
  /** The caller's own review + whether they're eligible to review. */
  getMine(productId: string, userId: string): Promise<MyReviewResponse>;
  /** Create or update the caller's review (must have purchased the product). */
  submit(
    productId: string,
    user: AuthenticatedUser,
    dto: CreateReviewDto,
  ): Promise<ProductReviewsResponse>;
  /** Remove the caller's review. */
  remove(productId: string, userId: string): Promise<ProductReviewsResponse>;
}
