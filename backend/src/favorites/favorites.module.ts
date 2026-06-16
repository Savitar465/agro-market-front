import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoritesController } from './controller/favorites.controller';
import { FavoritesService } from './services/favorites.service';
import { FavoritesRepository } from './repositories/favorites.repository';
import { FAVORITES_REPOSITORY, FAVORITES_SERVICE } from '../common/tokens';
import { Favorite } from './entities/favorite.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Favorite, Product])],
  controllers: [FavoritesController],
  providers: [
    { provide: FAVORITES_SERVICE, useClass: FavoritesService },
    { provide: FAVORITES_REPOSITORY, useClass: FavoritesRepository },
  ],
  exports: [FAVORITES_SERVICE],
})
export class FavoritesModule {}
