import {
  Body,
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
import { REVIEWS_SERVICE } from '../../common/tokens';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { Public } from '../../auth/guards/public-auth.decorator';
import { CreateReviewDto } from '../dto/create-review.dto';
import { IReviewsService } from '../services/reviews.service.interface';

@ApiTags('reviews')
@ApiBearerAuth()
@Controller()
export class ReviewsController {
  constructor(
    @Inject(REVIEWS_SERVICE)
    private readonly reviewsService: IReviewsService,
  ) {}

  @Get('products/:productId/reviews')
  @Public()
  @ApiOperation({ summary: 'Reviews + summary for a product' })
  @ApiResponse({ status: 200, description: 'Product reviews returned' })
  listForProduct(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.reviewsService.listForProduct(productId);
  }

  @Get('products/:productId/reviews/me')
  @ApiOperation({ summary: "The caller's own review + eligibility" })
  @ApiResponse({ status: 200, description: 'Eligibility and own review' })
  getMine(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.reviewsService.getMine(productId, req.user.sub);
  }

  @Post('products/:productId/reviews')
  @ApiOperation({ summary: 'Create or update your review of a product' })
  @ApiResponse({ status: 201, description: 'Review saved; reviews returned' })
  @ApiResponse({ status: 403, description: 'Product not purchased' })
  submit(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: CreateReviewDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.reviewsService.submit(productId, req.user, dto);
  }

  @Delete('products/:productId/reviews')
  @ApiOperation({ summary: 'Delete your review of a product' })
  @ApiResponse({ status: 200, description: 'Review removed; reviews returned' })
  remove(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.reviewsService.remove(productId, req.user.sub);
  }

  @Get('sellers/:sellerId/reviews')
  @Public()
  @ApiOperation({ summary: "Reviews + summary across a producer's products" })
  @ApiResponse({ status: 200, description: 'Producer reviews returned' })
  listForSeller(@Param('sellerId', ParseUUIDPipe) sellerId: string) {
    return this.reviewsService.listForSeller(sellerId);
  }
}
