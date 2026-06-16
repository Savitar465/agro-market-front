import { Controller, Get, Inject } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ADMIN_SERVICE } from '../../common/tokens';
import { IAdminService } from '../services/admin.service.interface';
import { Roles } from '../../auth/rbac/roles.decorator';
import { Role } from '../../auth/rbac/role.enum';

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
}
