import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { RoleService } from './role.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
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
    @Permissions(PERMISSIONS.PANEL_ROLES)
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
    @Permissions(PERMISSIONS.PANEL_ROLES)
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
    @Permissions(PERMISSIONS.PANEL_ROLES)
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

    @Post()
    @HttpCode(201)
    @Permissions(PERMISSIONS.ROLES_CREATE)
    @UseGuards(AuthGuard, PermissionsGuard)
    @ApiOperation({ summary: 'Create a new role' })
    @ApiBearerAuth()
    @ApiBody({
        type: CreateRoleDto,
        description: 'Role data',
    })
    @ApiResponse({
        status: 201,
        description: 'Role created successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid data or role key already exists',
    })
    async create(@Body() createRoleDto: CreateRoleDto): Promise<Role> {
        return this.roleService.create(createRoleDto);
    }

    @Patch(':id')
    @HttpCode(200)
    @Permissions(PERMISSIONS.ROLES_EDIT)
    @UseGuards(AuthGuard, PermissionsGuard)
    @ApiOperation({ summary: 'Update a role' })
    @ApiBearerAuth()
    @ApiBody({
        type: UpdateRoleDto,
        description: 'Role update data',
    })
    @ApiResponse({
        status: 200,
        description: 'Role updated successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Role is not editable',
    })
    @ApiResponse({
        status: 404,
        description: 'Role not found',
    })
    async update(
        @Param() params: findByIdDto,
        @Body() updateRoleDto: UpdateRoleDto,
    ): Promise<Role> {
        const role = await this.roleService.update(params.id, updateRoleDto);
        PermissionsGuard.clearCache(role.key);
        return role;
    }

    @Delete(':id')
    @HttpCode(200)
    @Permissions(PERMISSIONS.ROLES_DELETE)
    @UseGuards(AuthGuard, PermissionsGuard)
    @ApiOperation({ summary: 'Delete a role' })
    @ApiBearerAuth()
    @ApiResponse({
        status: 200,
        description: 'Role deleted successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'System roles cannot be deleted',
    })
    @ApiResponse({
        status: 404,
        description: 'Role not found',
    })
    async delete(@Param() params: findByIdDto): Promise<Role> {
        const role = await this.roleService.delete(params.id);
        PermissionsGuard.clearCache(role.key);
        return role;
    }
}
