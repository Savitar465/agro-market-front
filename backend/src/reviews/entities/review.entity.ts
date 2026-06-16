import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';

/**
 * A buyer's review of a product. One row per (user, product) — submitting again
 * updates the existing review. `sellerId` and `authorName` are denormalized so
 * producer-level aggregates and the review list render without extra joins.
 */
@Entity()
@Unique('UQ_review_user_product', ['userId', 'productId'])
export class Review extends BaseEntity {
  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column({ type: 'uuid' })
  productId: string;

  @Column({ type: 'uuid', nullable: true })
  sellerId?: string | null;

  @Column({ type: 'int' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment?: string | null;

  /** Snapshot of the reviewer's display name at submission time. */
  @Column({ type: 'varchar', length: 200 })
  authorName: string;
}
