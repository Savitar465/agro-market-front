import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { Product } from '../../products/entities/product.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import { User } from '../../users/entities/user.entity';
import { Review } from '../entities/review.entity';
import { CreateReviewDto } from '../dto/create-review.dto';
import {
  MyReviewResponse,
  ProductReviewsResponse,
  ReviewSummary,
  ReviewView,
} from '../dto/review.types';
import { IReviewsService } from './reviews.service.interface';

/** Order states that represent a completed purchase (everything past payment). */
const PAID_STATUSES = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

@Injectable()
export class ReviewsService implements IReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(OrderItem)
    private readonly itemRepo: Repository<OrderItem>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async listForProduct(productId: string): Promise<ProductReviewsResponse> {
    const reviews = await this.reviewRepo.find({
      where: { productId, isActive: true, isArchived: false },
      order: { createDateTime: 'DESC' },
    });
    return this.toResponse(reviews, null);
  }

  async listForSeller(sellerId: string): Promise<ProductReviewsResponse> {
    const reviews = await this.reviewRepo.find({
      where: { sellerId, isActive: true, isArchived: false },
      order: { createDateTime: 'DESC' },
    });
    return this.toResponse(reviews, null);
  }

  async getMine(productId: string, userId: string): Promise<MyReviewResponse> {
    const [canReview, mine] = await Promise.all([
      this.hasPurchased(productId, userId),
      this.reviewRepo.findOne({
        where: { productId, userId, isActive: true, isArchived: false },
      }),
    ]);
    return {
      canReview,
      myReview: mine ? this.toView(mine, userId) : null,
    };
  }

  async submit(
    productId: string,
    user: AuthenticatedUser,
    dto: CreateReviewDto,
  ): Promise<ProductReviewsResponse> {
    const product = await this.productRepo.findOne({
      where: { id: productId, isActive: true, isArchived: false },
    });
    if (!product) {
      throw new NotFoundException(`Product ${productId} not found`);
    }

    const purchased = await this.hasPurchased(productId, user.sub);
    if (!purchased) {
      throw new ForbiddenException(
        'You can only review products you have purchased',
      );
    }

    const existing = await this.reviewRepo.findOne({
      where: { productId, userId: user.sub },
    });

    if (existing) {
      existing.rating = dto.rating;
      existing.comment = dto.comment ?? null;
      existing.isActive = true;
      existing.isArchived = false;
      existing.sellerId = product.sellerId ?? null;
      existing.lastChangedBy = user.sub;
      await this.reviewRepo.save(existing);
    } else {
      const review = this.reviewRepo.create({
        productId,
        userId: user.sub,
        sellerId: product.sellerId ?? null,
        rating: dto.rating,
        comment: dto.comment ?? null,
        authorName: await this.resolveAuthorName(user),
        createdBy: user.sub,
        lastChangedBy: user.sub,
      });
      await this.reviewRepo.save(review);
    }

    await this.recomputeProductRating(productId);
    return this.listForProduct(productId);
  }

  async remove(
    productId: string,
    userId: string,
  ): Promise<ProductReviewsResponse> {
    await this.reviewRepo.update(
      { productId, userId },
      { isActive: false, isArchived: true, lastChangedBy: userId },
    );
    await this.recomputeProductRating(productId);
    return this.listForProduct(productId);
  }

  /** True when the user has a paid order containing this product. */
  private async hasPurchased(
    productId: string,
    userId: string,
  ): Promise<boolean> {
    const count = await this.itemRepo
      .createQueryBuilder('i')
      .innerJoin('i.order', 'o')
      .where('i.productId = :productId', { productId })
      .andWhere('o.userId = :userId', { userId })
      .andWhere('o.status IN (:...statuses)', { statuses: PAID_STATUSES })
      .getCount();
    return count > 0;
  }

  /** Keeps the product's denormalized `rating` in sync with its reviews. */
  private async recomputeProductRating(productId: string): Promise<void> {
    const row = await this.reviewRepo
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .where('r.productId = :productId', { productId })
      .andWhere('r.isActive = true')
      .andWhere('r.isArchived = false')
      .getRawOne<{ avg: string | null }>();
    const average = row?.avg ? Math.round(Number(row.avg) * 10) / 10 : null;
    // Raw set so we can clear the rating (NULL) when the last review is removed;
    // the entity types `rating` as number | undefined.
    await this.productRepo
      .createQueryBuilder()
      .update(Product)
      .set({ rating: average === null ? () => 'NULL' : average })
      .where('id = :id', { id: productId })
      .execute();
  }

  private async resolveAuthorName(user: AuthenticatedUser): Promise<string> {
    const record = await this.userRepo.findOne({ where: { id: user.sub } });
    return record?.name || user.username || 'Cliente';
  }

  private toResponse(
    reviews: Review[],
    viewerId: string | null,
  ): ProductReviewsResponse {
    return {
      summary: this.summarize(reviews),
      reviews: reviews.map((review) => this.toView(review, viewerId)),
    };
  }

  private summarize(reviews: Review[]): ReviewSummary {
    const distribution: Record<string, number> = {
      '1': 0,
      '2': 0,
      '3': 0,
      '4': 0,
      '5': 0,
    };
    let sum = 0;
    for (const review of reviews) {
      const star = String(review.rating);
      distribution[star] = (distribution[star] ?? 0) + 1;
      sum += review.rating;
    }
    const count = reviews.length;
    const average = count > 0 ? Math.round((sum / count) * 10) / 10 : null;
    return { count, average, distribution };
  }

  private toView(review: Review, viewerId: string | null): ReviewView {
    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment ?? null,
      authorName: review.authorName,
      createDateTime: review.createDateTime,
      mine: viewerId != null && review.userId === viewerId,
    };
  }
}
