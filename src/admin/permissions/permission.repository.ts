// src/admin/permissions/permission.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class PermissionRepository {
  constructor(private prisma: PrismaService) { }



  async findAll() {
    return this.prisma.permission.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findById(permissionId: string) {
    return this.prisma.permission.findFirst({
      where: {
        id: permissionId,
        deletedAt: null,
      },
    });
  }

  async findByName(name: string) {
    return this.prisma.permission.findFirst({
      where: {
        name,
        deletedAt: null,
      },
    });
  }

  async findByIds(permissionIds: string[]) {
    return this.prisma.permission.findMany({
      where: {
        id: { in: permissionIds },
        deletedAt: null,
      },
    });
  }

  async create(data: {
    name: string;
    description?: string;
    createdBy?: string;
    updatedBy?: string;
  }) {
    return this.prisma.permission.create({
      data: {
        name: data.name,
        description: data.description,
        createdBy: data.createdBy
          ? { connect: { id: data.createdBy } }
          : undefined,
        updatedBy: data.updatedBy
          ? { connect: { id: data.updatedBy } }
          : undefined,
      },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      description?: string;
      updatedBy?: string;
    },
  ) {
    return this.prisma.permission.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        updatedBy: data.updatedBy
          ? { connect: { id: data.updatedBy } }
          : undefined,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async softDelete(id: string) {
    return this.prisma.permission.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async getRolesWithPermission(permissionId: string) {
    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: { permissionId },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
    });

    return rolePermissions.map((rp) => rp.role);
  }



  async findRoleById(roleId: string) {
    return this.prisma.role.findFirst({
      where: {
        id: roleId,
        deletedAt: null,
      },
    });
  }

  async getRoleWithPermissions(roleId: string) {
    return this.prisma.role.findUnique({
      where: { id: roleId },
      include: {
        rolePermissions: {
          include: {
            permission: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        },
      },
    });
  }

  async findRolePermission(roleId: string, permissionId: string) {
    return this.prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId,
          permissionId,
        },
      },
    });
  }


  async assignPermissionsToRole(roleId: string, permissionIds: string[]) {
    // ✅ FIX: Explicitly type the results array
    const results: Array<{
      id: string;
      roleId: string;
      permissionId: string;
      createdAt: Date;
      permission: {
        id: string;
        name: string;
        description: string | null;
      };
    }> = [];

    for (const permissionId of permissionIds) {
      try {
        const rolePermission = await this.prisma.rolePermission.create({
          data: {
            roleId,
            permissionId,
          },
          include: {
            permission: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        });
        results.push(rolePermission);
      } catch (error) {
        // Skip if already exists (unique constraint violation)
        continue;
      }
    }

    return results;
  }


  async removePermissionFromRole(roleId: string, permissionId: string) {
    return this.prisma.rolePermission.delete({
      where: {
        roleId_permissionId: {
          roleId,
          permissionId,
        },
      },
    });
  }


  async findUserWithPermissions(userId: string) {
    return this.prisma.user.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: {
                permission: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }
}
