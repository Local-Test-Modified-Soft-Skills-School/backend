import {
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from 'src/database/models/role.schema';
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
  ) { }

  async onModuleInit() {
    await this.seedDefaultRoles();
  }


  async seedDefaultRoles(): Promise<void> {
    for (const roleData of DEFAULT_ROLES) {
      const existingRole = await this.roleModel.findOne({ key: roleData.key });
      if (!existingRole) {
        await this.roleModel.create(roleData);
        this.logger.info(`Created default role: ${roleData.key}`);
      } else {
        await this.roleModel.updateOne(
          { key: roleData.key },
          {
            $set: {
              permissions: roleData.permissions,
              isSystem: roleData.isSystem,
              isEditable: roleData.isEditable,
              description: roleData.description,
            },
          },
        );
        this.logger.info(`Updated default role: ${roleData.key}`);
      }
    }
  }


  async findAll(): Promise<Role[]> {
    return this.roleModel.find().sort({ isSystem: -1, name: 1 }).exec();
  }

  async findById(id: string): Promise<Role> {
    const role = await this.roleModel.findById(id).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async findByKey(key: string): Promise<Role> {
    const role = await this.roleModel.findOne({ key }).exec();
    if (!role) {
      throw new NotFoundException(`Role with key "${key}" not found`);
    }
    return role;
  }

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

  async hasPermission(roleKey: string, permission: string): Promise<boolean> {
    const permissions = await this.getEffectivePermissions(roleKey);
    return permissions.includes(permission);
  }
}
