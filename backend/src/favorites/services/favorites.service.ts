import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FAVORITES_REPOSITORY } from '../../common/tokens';
import { Product } from '../../products/entities/product.entity';
import { IFavoritesRepository } from '../repositories/favorites.repository.interface';
import { IFavoritesService } from './favorites.service.interface';

@Injectable()
export class FavoritesService implements IFavoritesService {
  constructor(
    @Inject(FAVORITES_REPOSITORY)
    private readonly favoritesRepository: IFavoritesRepository,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  list(userId: string): Promise<Product[]> {
    return this.favoritesRepository.listProducts(userId);
  }

  listIds(userId: string): Promise<string[]> {
    return this.favoritesRepository.listProductIds(userId);
  }

  async add(userId: string, productId: string): Promise<{ productId: string }> {
    const product = await this.productRepo.findOne({
      where: { id: productId, isActive: true, isArchived: false },
    });
    if (!product) {
      throw new NotFoundException(`Product ${productId} not found`);
    }

    await this.favoritesRepository.add(userId, productId);
    return { productId };
  }

  async remove(
    userId: string,
    productId: string,
  ): Promise<{ productId: string }> {
    await this.favoritesRepository.remove(userId, productId);
    return { productId };
  }
}
