import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsController } from './controller/reviews.controller';
import { ReviewsService } from './services/reviews.service';
import { REVIEWS_SERVICE } from '../common/tokens';
import { Review } from './entities/review.entity';
import { Product } from '../products/entities/product.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Review, Product, OrderItem, User])],
  controllers: [ReviewsController],
  providers: [{ provide: REVIEWS_SERVICE, useClass: ReviewsService }],
  exports: [REVIEWS_SERVICE],
})
export class ReviewsModule {}
