import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ORDERS_SERVICE, SELLER_ANALYTICS_SERVICE } from '../../common/tokens';
import { IOrdersService } from '../services/orders.service.interface';
import { ISellerAnalyticsService } from '../services/seller-analytics.service.interface';
import { UpdateOrderStatusDto } from '../dto/update-order-status.dto';
import { OrdersQueryDto } from '../dto/orders-query.dto';
import { Roles } from '../../auth/rbac/roles.decorator';
import { Role } from '../../auth/rbac/role.enum';
import { AuthenticatedUser } from '../../common/types/authenticated-user';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(
    @Inject(ORDERS_SERVICE)
    private readonly ordersService: IOrdersService,
    @Inject(SELLER_ANALYTICS_SERVICE)
    private readonly sellerAnalytics: ISellerAnalyticsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Order history of the authenticated buyer' })
  @ApiResponse({ status: 200, description: 'Orders returned, newest first' })
  findMine(
    @Request() req: { user: AuthenticatedUser },
    @Query() query: OrdersQueryDto,
  ) {
    return this.ordersService.findMine(req.user.sub, query);
  }

  @Get('sales')
  @Roles(Role.Admin, Role.Seller)
  @ApiOperation({
    summary: 'Incoming orders that include the seller products (admin: all)',
  })
  @ApiResponse({ status: 200, description: 'Sales orders returned' })
  findSales(
    @Request() req: { user: AuthenticatedUser },
    @Query() query: OrdersQueryDto,
  ) {
    return this.ordersService.findSales(req.user, query);
  }

  @Get('sales/analytics')
  @Roles(Role.Admin, Role.Seller)
  @ApiOperation({
    summary: 'Sales analytics for the authenticated seller (resumen)',
  })
  @ApiResponse({ status: 200, description: 'Seller analytics returned' })
  @ApiResponse({ status: 403, description: 'No seller profile' })
  salesAnalytics(@Request() req: { user: AuthenticatedUser }) {
    return this.sellerAnalytics.getForUser(req.user);
  }

  @Get(':orderId')
  @ApiOperation({ summary: 'Get a single order (status + confirmation)' })
  @ApiResponse({ status: 200, description: 'Order returned' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  findOne(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.ordersService.findOneForUser(req.user.sub, orderId);
  }

  @Patch(':orderId/status')
  @Roles(Role.Admin, Role.Seller)
  @ApiOperation({ summary: 'Advance the fulfillment status of an order' })
  @ApiResponse({ status: 200, description: 'Order status updated' })
  @ApiResponse({ status: 403, description: 'Not allowed / invalid transition' })
  updateStatus(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @Body() dto: UpdateOrderStatusDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.ordersService.updateStatus(orderId, dto.status, req.user);
  }
}
