import {
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FAVORITES_SERVICE } from '../../common/tokens';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { IFavoritesService } from '../services/favorites.service.interface';

@ApiTags('favorites')
@ApiBearerAuth()
@Controller('favorites')
export class FavoritesController {
  constructor(
    @Inject(FAVORITES_SERVICE)
    private readonly favoritesService: IFavoritesService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Get the authenticated user's favorite products" })
  @ApiResponse({ status: 200, description: 'List of favorited products' })
  list(@Request() req: { user: AuthenticatedUser }) {
    return this.favoritesService.list(req.user.sub);
  }

  @Get('ids')
  @ApiOperation({ summary: 'Get the ids of the favorited products' })
  @ApiResponse({ status: 200, description: 'List of favorited product ids' })
  listIds(@Request() req: { user: AuthenticatedUser }) {
    return this.favoritesService.listIds(req.user.sub);
  }

  @Post(':productId')
  @ApiOperation({ summary: 'Add a product to favorites' })
  @ApiResponse({ status: 201, description: 'Product favorited' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  add(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.favoritesService.add(req.user.sub, productId);
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove a product from favorites' })
  @ApiResponse({ status: 200, description: 'Product removed from favorites' })
  remove(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.favoritesService.remove(req.user.sub, productId);
  }
}
