import {
    Controller,
    Get,
    HttpCode,
    Param,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { RoleService } from './role.service';
import { Role } from 'src/database/models/role.schema';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { findByIdDto } from 'src/common/dto/findById.dto';

@ApiTags('Role')
@Controller('roles')
export class RoleController {
    constructor(private readonly roleService: RoleService) { }

    @Get()
    @HttpCode(200)
    @Permissions(PERMISSIONS.ROLES_VIEW)
    @UseGuards(AuthGuard, PermissionsGuard)
    @ApiOperation({ summary: 'Get all roles' })
    @ApiBearerAuth()
    @ApiResponse({
        status: 200,
        description: 'List of all roles',
    })
    async findAll(): Promise<Role[]> {
        return this.roleService.findAll();
    }

    @Get('permissions')
    @HttpCode(200)
    @Permissions(PERMISSIONS.ROLES_VIEW)
    @UseGuards(AuthGuard, PermissionsGuard)
    @ApiOperation({ summary: 'Get all available permissions' })
    @ApiBearerAuth()
    @ApiResponse({
        status: 200,
        description: 'List of all available permissions grouped by category',
    })
    getPermissions() {
        return this.roleService.getPermissions();
    }

    @Get(':id')
    @HttpCode(200)
    @Permissions(PERMISSIONS.ROLES_VIEW)
    @UseGuards(AuthGuard, PermissionsGuard)
    @ApiOperation({ summary: 'Get role by ID' })
    @ApiBearerAuth()
    @ApiResponse({
        status: 200,
        description: 'Role details',
    })
    @ApiResponse({
        status: 404,
        description: 'Role not found',
    })
    async findOne(@Param() params: findByIdDto): Promise<Role> {
        return this.roleService.findById(params.id);
    }
}
