// src/admin/permissions/permissions.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PermissionRepository } from './permission.repository';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { AssignPermissionsToRoleDto } from './dto/assign-permissions-to-role.dto';
import { RemovePermissionFromRoleDto } from './dto/remove-permission-from-role.dto';

@Injectable()
export class PermissionsService {
  constructor(private permissionRepository: PermissionRepository) { }



  async createPermission(dto: CreatePermissionDto, adminId: string) {
    const existingPermission = await this.permissionRepository.findByName(dto.name);
    if (existingPermission) {
      throw new ConflictException(`Permission "${dto.name}" already exists`);
    }

    const permission = await this.permissionRepository.create({
      name: dto.name,
      description: dto.description,
      createdBy: adminId,
      updatedBy: adminId,
    });

    return {
      success: true,
      message: 'Permission created successfully',
      data: permission,
    };
  }

  async findAll() {
    const permissions = await this.permissionRepository.findAll();
    return {
      success: true,
      data: permissions,
      meta: {
        total: permissions.length,
      },
    };
  }

  async findOne(id: string) {
    const permission = await this.permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }


    const roles = await this.permissionRepository.getRolesWithPermission(id);

    return {
      success: true,
      data: {
        ...permission,
        assignedToRoles: roles,
      },
    };
  }

  async updatePermission(id: string, dto: UpdatePermissionDto, adminId: string) {
    const permission = await this.permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    if (dto.name && dto.name !== permission.name) {
      const existing = await this.permissionRepository.findByName(dto.name);
      if (existing) {
        throw new ConflictException(`Permission "${dto.name}" already exists`);
      }
    }

    const updated = await this.permissionRepository.update(id, {
      ...dto,
      updatedBy: adminId,
    });

    return {
      success: true,
      message: 'Permission updated successfully',
      data: updated,
    };
  }

  async deletePermission(id: string) {
    const permission = await this.permissionRepository.findById(id);
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    await this.permissionRepository.softDelete(id);

    return {
      success: true,
      message: `Permission "${permission.name}" deleted successfully`,
    };
  }



  async getRolePermissions(roleId: string) {
    const role = await this.permissionRepository.findRoleById(roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const roleWithPermissions = await this.permissionRepository.getRoleWithPermissions(roleId);

    // ✅ FIX: Add null check
    if (!roleWithPermissions) {
      throw new NotFoundException('Role not found');
    }

    const permissions = roleWithPermissions.rolePermissions.map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      description: rp.permission.description,
      assignedAt: rp.createdAt,
    }));

    return {
      success: true,
      data: {
        roleId: role.id,
        roleName: role.name,
        roleDescription: role.description,
        permissions,
        totalPermissions: permissions.length,
      },
    };
  }


  async assignPermissionsToRole(dto: AssignPermissionsToRoleDto, adminId: string) {
    const role = await this.permissionRepository.findRoleById(dto.roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Verify all permissions exist
    const permissions = await this.permissionRepository.findByIds(dto.permissionIds);
    if (permissions.length !== dto.permissionIds.length) {
      throw new BadRequestException('One or more permissions not found');
    }

    const results = await this.permissionRepository.assignPermissionsToRole(
      dto.roleId,
      dto.permissionIds,
    );

    return {
      success: true,
      message: `${results.length} permission(s) assigned to role "${role.name}" successfully`,
      data: {
        roleId: role.id,
        roleName: role.name,
        assignedCount: results.length,
        permissions: results,
      },
    };
  }

  async removeSpecificPermission(roleId: string, permissionId: string) {

    return this.removePermissionFromRole({ roleId, permissionId }, '');
  }



  async removePermissionFromRole(dto: RemovePermissionFromRoleDto, adminId?: string) {
    const role = await this.permissionRepository.findRoleById(dto.roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const permission = await this.permissionRepository.findById(dto.permissionId);
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    const rolePermission = await this.permissionRepository.findRolePermission(
      dto.roleId,
      dto.permissionId,
    );

    if (!rolePermission) {
      throw new NotFoundException('Permission not assigned to this role');
    }

    await this.permissionRepository.removePermissionFromRole(dto.roleId, dto.permissionId);

    return {
      success: true,
      message: `Permission "${permission.name}" removed from role "${role.name}" successfully`,
    };
  }



  async getUserPermissions(userId: string) {
    const user = await this.permissionRepository.findUserWithPermissions(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const rolePermissions =
      user.role?.rolePermissions?.map((rp) => ({
        id: rp.permission.id,
        name: rp.permission.name,
        description: rp.permission.description,
      })) || [];

    return {
      success: true,
      data: {
        userId: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: {
          id: user.role?.id,
          name: user.role?.name,
          description: user.role?.description,
        },
        permissions: rolePermissions,
        totalPermissions: rolePermissions.length,
      },
    };
  }
}
