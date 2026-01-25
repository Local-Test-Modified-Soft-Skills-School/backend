import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { LoggerService } from '../helpers/winston.logger';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from 'src/database/models/role.schema';
import { ALL_PERMISSIONS } from '../constants/permissions.constant';

interface CachedRole {
  permissions: string[];
  expiresAt: number;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  private static roleCache = new Map<string, CachedRole>();
  private static readonly CACHE_TTL_MS = 5 * 60 * 1000; 

  constructor(
    private reflector: Reflector,
    private logger: LoggerService,
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
        PERMISSIONS_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (!requiredPermissions || requiredPermissions.length === 0) {
        return true;
      }

      const request = context.switchToHttp().getRequest();
      const user = request.user;

      if (!user?.role) {
        throw new ForbiddenException('User role not found');
      }

      const effectivePermissions = await this.getCachedPermissions(user.role);

      // Check if user has ALL required permissions
      const hasAllPermissions = requiredPermissions.every((p) =>
        effectivePermissions.includes(p),
      );

      if (!hasAllPermissions) {
        const missing = requiredPermissions.filter(
          (p) => !effectivePermissions.includes(p),
        );
        this.logger.info(
          `Access denied for role ${user.role}. Missing: ${missing.join(', ')}`,
        );
        throw new ForbiddenException('Insufficient permissions');
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      this.logger.error(`PermissionsGuard error: ${error}`);
      throw new ForbiddenException('Permission check failed');
    }
  }

  /**
   * Get cached permissions for a role, fetching from DB if cache expired
   */
  private async getCachedPermissions(roleKey: string): Promise<string[]> {
    const now = Date.now();
    const cached = PermissionsGuard.roleCache.get(roleKey);

    // Return cached if valid
    if (cached && cached.expiresAt > now) {
      return cached.permissions;
    }

    // Fetch from database
    const role = await this.roleModel.findOne({ key: roleKey }).exec();

    if (!role) {
      throw new ForbiddenException(`Role "${roleKey}" not found`);
    }

    // Get effective permissions (including inheritance)
    const permissions = await this.getEffectivePermissions(role);

    // Cache the result
    PermissionsGuard.roleCache.set(roleKey, {
      permissions,
      expiresAt: now + PermissionsGuard.CACHE_TTL_MS,
    });

    return permissions;
  }

  /**
   * Get permissions including inherited ones
   */
  private async getEffectivePermissions(role: RoleDocument): Promise<string[]> {
    // Wildcard means all permissions
    if (role.permissions.includes('*')) {
      return ALL_PERMISSIONS;
    }

    let permissions = [...role.permissions];

    // Add inherited permissions
    if (role.inheritFrom) {
      const parentRole = await this.roleModel
        .findById(role.inheritFrom)
        .exec();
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
   * Clear cache for a specific role (call when role is updated)
   */
  static clearCache(roleKey?: string): void {
    if (roleKey) {
      PermissionsGuard.roleCache.delete(roleKey);
    } else {
      PermissionsGuard.roleCache.clear();
    }
  }
}
