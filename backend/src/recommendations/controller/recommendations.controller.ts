import {
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Query,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RECOMMENDATIONS_SERVICE } from '../../common/tokens';
import { IRecommendationsService } from '../services/recommendations.service.interface';
import { RecommendationQueryDto } from '../dto/recommendation-query.dto';
import { DemandQueryDto } from '../dto/demand-query.dto';
import { Public } from '../../auth/guards/public-auth.decorator';
import { Roles } from '../../auth/rbac/roles.decorator';
import { Role } from '../../auth/rbac/role.enum';
import { AuthenticatedUser } from '../../common/types/authenticated-user';

@ApiTags('recommendations')
@ApiBearerAuth()
@Controller('recommendations')
export class RecommendationsController {
  constructor(
    @Inject(RECOMMENDATIONS_SERVICE)
    private readonly service: IRecommendationsService,
  ) {}

  @Get('popular')
  @Public()
  @ApiOperation({
    summary:
      'Basic recommendation: best-selling products (homepage / cold start)',
  })
  @ApiResponse({ status: 200, description: 'Popular products, scored' })
  getPopular(@Query() query: RecommendationQueryDto) {
    return this.service.getPopular(this.toOptions(query));
  }

  @Get('products/:id/similar')
  @Public()
  @ApiOperation({
    summary: 'Basic recommendation: content-based "similar products" to one',
  })
  @ApiResponse({ status: 200, description: 'Similar products, scored' })
  @ApiResponse({ status: 404, description: 'Seed product not found' })
  getSimilar(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: RecommendationQueryDto,
  ) {
    return this.service.getSimilar(id, this.toOptions(query));
  }

  @Get('for-me')
  @ApiOperation({
    summary: 'Behavior-based hybrid recommendations for the signed-in user',
  })
  @ApiResponse({ status: 200, description: 'Personalized products, scored' })
  getForUser(
    @Request() req: { user: AuthenticatedUser },
    @Query() query: RecommendationQueryDto,
  ) {
    return this.service.getForUser(req.user.sub, this.toOptions(query));
  }

  @Get('demand')
  @Roles(Role.Admin, Role.Seller)
  @ApiOperation({
    summary: 'Simple demand analysis: top products, by category, monthly trend',
  })
  @ApiResponse({ status: 200, description: 'Aggregated demand figures' })
  getDemand(@Query() query: DemandQueryDto) {
    return this.service.getDemandAnalysis(query);
  }

  @Get('engine')
  @Public()
  @ApiOperation({
    summary: 'Technical metadata of the implemented AI (signals, weights, LLM)',
  })
  @ApiResponse({ status: 200, description: 'Engine description' })
  getEngine() {
    return this.service.getEngineInfo();
  }

  private toOptions(query: RecommendationQueryDto) {
    return {
      limit: query.limit ?? 8,
      explain: query.explain ?? false,
    };
  }
}
