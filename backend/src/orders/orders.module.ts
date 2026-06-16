import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersController } from './controller/orders.controller';
import { OrdersService } from './services/orders.service';
import { SellerAnalyticsService } from './services/seller-analytics.service';
import { OrdersRepository } from './repositories/orders.repository';
import {
  ORDERS_REPOSITORY,
  ORDERS_SERVICE,
  SELLER_ANALYTICS_SERVICE,
} from '../common/tokens';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from '../products/entities/product.entity';
import { SellersModule } from '../sellers/sellers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product]),
    SellersModule,
  ],
  controllers: [OrdersController],
  providers: [
    { provide: ORDERS_SERVICE, useClass: OrdersService },
    { provide: ORDERS_REPOSITORY, useClass: OrdersRepository },
    { provide: SELLER_ANALYTICS_SERVICE, useClass: SellerAnalyticsService },
  ],
  exports: [ORDERS_SERVICE],
})
export class OrdersModule {}
