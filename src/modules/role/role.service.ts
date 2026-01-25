import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from 'src/database/models/role.schema';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLES,
  PERMISSION_GROUPS,
} from 'src/common/constants/permissions.constant';
import { LoggerService } from 'src/common/helpers/winston.logger';

@Injectable()
export class RoleService implements OnModuleInit {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
    private logger: LoggerService,
  ) {}

  /**
   * Initialize default roles on module startup
   */
  async onModuleInit() {
    await this.seedDefaultRoles();
  }

  /**
   * Seed default roles if they don't exist
   */
  async seedDefaultRoles(): Promise<void> {
    for (const roleData of DEFAULT_ROLES) {
      const existingRole = await this.roleModel.findOne({ key: roleData.key });
      if (!existingRole) {
        await this.roleModel.create(roleData);
        this.logger.info(`Created default role: ${roleData.key}`);
      }
    }
  }

  /**
   * Get all roles
   */
  async findAll(): Promise<Role[]> {
    return this.roleModel.find().sort({ isSystem: -1, name: 1 }).exec();
  }

  /**
   * Get role by ID
   */
  async findById(id: string): Promise<Role> {
    const role = await this.roleModel.findById(id).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  /**
   * Get role by key (e.g., 'ADMIN', 'USER')
   */
  async findByKey(key: string): Promise<Role> {
    const role = await this.roleModel.findOne({ key }).exec();
    if (!role) {
      throw new NotFoundException(`Role with key "${key}" not found`);
    }
    return role;
  }


  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const existingRole = await this.roleModel.findOne({
      key: createRoleDto.key.toUpperCase(),
    });
    if (existingRole) {
      throw new BadRequestException('Role with this key already exists');
    }

    const invalidPermissions = createRoleDto.permissions.filter(
      (p) => !ALL_PERMISSIONS.includes(p as any),
    );
    if (invalidPermissions.length > 0) {
      throw new BadRequestException(
        `Invalid permissions: ${invalidPermissions.join(', ')}`,
      );
    }

    const role = await this.roleModel.create({
      ...createRoleDto,
      key: createRoleDto.key.toUpperCase(),
      isSystem: false,
      isEditable: true,
    });

    return role;
  }

  /**
   * Update an existing role
   */
  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.roleModel.findById(id).exec();

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (!role.isEditable) {
      throw new BadRequestException('This role cannot be edited');
    }

    if (updateRoleDto.permissions) {
      const invalidPermissions = updateRoleDto.permissions.filter(
        (p) => !ALL_PERMISSIONS.includes(p as any),
      );
      if (invalidPermissions.length > 0) {
        throw new BadRequestException(
          `Invalid permissions: ${invalidPermissions.join(', ')}`,
        );
      }
    }

    const updatedRole = await this.roleModel
      .findByIdAndUpdate(id, updateRoleDto, { new: true })
      .exec();

    return updatedRole;
  }

  /**
   * Delete a role
   */
  async delete(id: string): Promise<Role> {
    const role = await this.roleModel.findById(id).exec();

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.isSystem) {
      throw new BadRequestException('System roles cannot be deleted');
    }

    await this.roleModel.findByIdAndDelete(id).exec();
    return role;
  }

  /**
   * Get all available permissions grouped by category
   */
  getPermissions(): { groups: typeof PERMISSION_GROUPS; all: string[] } {
    return {
      groups: PERMISSION_GROUPS,
      all: ALL_PERMISSIONS,
    };
  }

  async getEffectivePermissions(roleKey: string): Promise<string[]> {
    const role = await this.findByKey(roleKey);

    if (role.permissions.includes('*')) {
      return ALL_PERMISSIONS;
    }

    let permissions = [...role.permissions];

    if (role.inheritFrom) {
      const parentRole = await this.roleModel.findById(role.inheritFrom).exec();
      if (parentRole) {
        const parentPermissions = parentRole.permissions.includes('*')
          ? ALL_PERMISSIONS
          : parentRole.permissions;
        permissions = [...new Set([...permissions, ...parentPermissions])];
      }
    }

    return permissions;
  }

  /**
   * Check if a role has specific permission
   */
  async hasPermission(roleKey: string, permission: string): Promise<boolean> {
    const permissions = await this.getEffectivePermissions(roleKey);
    return permissions.includes(permission);
  }
}
