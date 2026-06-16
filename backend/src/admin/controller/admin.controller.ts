import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ADMIN_SERVICE } from '../../common/tokens';
import { AuthenticatedUser } from '../../common/types/authenticated-user';
import { IAdminService } from '../services/admin.service.interface';
import { Roles } from '../../auth/rbac/roles.decorator';
import { Role } from '../../auth/rbac/role.enum';
import { UpdateSellerVerificationDto } from '../dto/update-seller-verification.dto';
import { InviteSellerDto } from '../dto/invite-seller.dto';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@Roles(Role.Admin)
export class AdminController {
  constructor(
    @Inject(ADMIN_SERVICE) private readonly adminService: IAdminService,
  ) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Platform supervision: aggregate stats and recent activity',
  })
  @ApiResponse({ status: 200, description: 'Admin dashboard overview' })
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('products')
  @ApiOperation({
    summary: 'Every product across all sellers and statuses (admin management)',
  })
  @ApiResponse({ status: 200, description: 'All non-archived products' })
  findAllProducts() {
    return this.adminService.findAllProducts();
  }

  @Get('sellers')
  @ApiOperation({
    summary: 'Every producer with verification state + product count',
  })
  @ApiResponse({ status: 200, description: 'Producers for the admin table' })
  findAllSellers() {
    return this.adminService.findAllSellers();
  }

  @Patch('sellers/:id/verification')
  @ApiOperation({ summary: 'Approve / reject / reset a producer verification' })
  @ApiResponse({ status: 200, description: 'Updated producer' })
  @ApiResponse({ status: 404, description: 'Seller not found' })
  setSellerVerification(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSellerVerificationDto,
  ) {
    return this.adminService.setSellerVerification(id, dto.status);
  }

  @Post('sellers/invite')
  @ApiOperation({
    summary: 'Invite a producer: create a seller account + profile',
  })
  @ApiResponse({
    status: 201,
    description: 'Producer account created with a temporary password',
  })
  @ApiResponse({ status: 409, description: 'Username already exists' })
  inviteSeller(
    @Body() dto: InviteSellerDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.adminService.inviteSeller(dto, req.user.sub);
  }
}
