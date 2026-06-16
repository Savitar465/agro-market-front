import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../entities/favorite.entity';
import { Product } from '../../products/entities/product.entity';
import { IFavoritesRepository } from './favorites.repository.interface';

@Injectable()
export class FavoritesRepository implements IFavoritesRepository {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepo: Repository<Favorite>,
  ) {}

  async listProducts(userId: string): Promise<Product[]> {
    const rows = await this.favoriteRepo.find({
      where: { userId, isActive: true, isArchived: false },
      relations: ['product', 'product.seller'],
      order: { createDateTime: 'DESC' },
    });
    // Keep only favorites that still point at a live product.
    return rows
      .map((row) => row.product)
      .filter(
        (product): product is Product =>
          Boolean(product) && product.isActive === true && !product.isArchived,
      );
  }

  async listProductIds(userId: string): Promise<string[]> {
    const rows = await this.favoriteRepo.find({
      where: { userId, isActive: true, isArchived: false },
      select: { productId: true },
      order: { createDateTime: 'DESC' },
    });
    return rows.map((row) => row.productId);
  }

  async add(userId: string, productId: string): Promise<void> {
    const existing = await this.favoriteRepo.findOne({
      where: { userId, productId },
    });

    if (existing) {
      // Re-activate a previously removed favorite instead of inserting a
      // duplicate (the unique constraint would otherwise reject it).
      if (!existing.isActive || existing.isArchived) {
        existing.isActive = true;
        existing.isArchived = false;
        existing.lastChangedBy = userId;
        await this.favoriteRepo.save(existing);
      }
      return;
    }

    const favorite = this.favoriteRepo.create({
      userId,
      productId,
      createdBy: userId,
      lastChangedBy: userId,
    });
    await this.favoriteRepo.save(favorite);
  }

  async remove(userId: string, productId: string): Promise<void> {
    await this.favoriteRepo.update(
      { userId, productId },
      { isActive: false, isArchived: true, lastChangedBy: userId },
    );
  }
}
