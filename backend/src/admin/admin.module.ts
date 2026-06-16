import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './controller/admin.controller';
import { AdminService } from './services/admin.service';
import { ADMIN_SERVICE } from '../common/tokens';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/entities/order.entity';
import { Seller } from '../sellers/entities/seller.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Product, Order, Seller])],
  controllers: [AdminController],
  providers: [{ provide: ADMIN_SERVICE, useClass: AdminService }],
})
export class AdminModule {}
