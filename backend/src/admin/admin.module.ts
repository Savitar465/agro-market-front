import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './controller/admin.controller';
import { AdminService } from './services/admin.service';
import { ADMIN_SERVICE } from '../common/tokens';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/entities/order.entity';
import { Seller } from '../sellers/entities/seller.entity';
import { UsersModule } from '../users/users.module';
import { SellersModule } from '../sellers/sellers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Product, Order, Seller]),
    UsersModule,
    SellersModule,
  ],
  controllers: [AdminController],
  providers: [{ provide: ADMIN_SERVICE, useClass: AdminService }],
})
export class AdminModule {}
