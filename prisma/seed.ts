// prisma/seeds/permissions.seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPermissions() {
  console.log('🌱 Seeding permissions...');

  // Define all permissions with categories
  const permissions = [
    // User Management Permissions
    {
      name: 'user.view',
      description: 'View users and their details',
      category: 'User Management',
    },
    {
      name: 'user.create',
      description: 'Create new users',
      category: 'User Management',
    },
    {
      name: 'user.update',
      description: 'Update user information',
      category: 'User Management',
    },
    {
      name: 'user.update.status',
      description: 'Change user status (active, inactive, suspended, etc.)',
      category: 'User Management',
    },
    {
      name: 'user.delete',
      description: 'Soft delete users',
      category: 'User Management',
    },
    {
      name: 'user.delete.permanent',
      description: 'Permanently delete users (irreversible)',
      category: 'User Management',
    },

    // Role Management Permissions
    {
      name: 'role.view',
      description: 'View roles',
      category: 'Role Management',
    },
    {
      name: 'role.create',
      description: 'Create new roles',
      category: 'Role Management',
    },
    {
      name: 'role.update',
      description: 'Update role information',
      category: 'Role Management',
    },
    {
      name: 'role.delete',
      description: 'Delete roles',
      category: 'Role Management',
    },

    // Permission Management Permissions
    {
      name: 'permission.view',
      description: 'View permissions',
      category: 'Permission Management',
    },
    {
      name: 'permission.create',
      description: 'Create new permissions',
      category: 'Permission Management',
    },
    {
      name: 'permission.update',
      description: 'Update permission information',
      category: 'Permission Management',
    },
    {
      name: 'permission.delete',
      description: 'Delete permissions',
      category: 'Permission Management',
    },
    {
      name: 'permission.assign',
      description: 'Assign permissions to roles',
      category: 'Permission Management',
    },
    {
      name: 'permission.revoke',
      description: 'Revoke permissions from roles',
      category: 'Permission Management',
    },

    // Package Management Permissions
    {
      name: 'package.view',
      description: 'View packages',
      category: 'Package Management',
    },
    {
      name: 'package.create',
      description: 'Create new packages',
      category: 'Package Management',
    },
    {
      name: 'package.update',
      description: 'Update package information',
      category: 'Package Management',
    },
    {
      name: 'package.delete',
      description: 'Delete packages',
      category: 'Package Management',
    },

    // Service Management Permissions ✅ ADDED
    {
      name: 'service.view',
      description: 'View services',
      category: 'Service Management',
    },
    {
      name: 'service.create',
      description: 'Create new services',
      category: 'Service Management',
    },
    {
      name: 'service.update',
      description: 'Update service information',
      category: 'Service Management',
    },
    {
      name: 'service.delete',
      description: 'Delete services',
      category: 'Service Management',
    },

    // Session Management Permissions
    {
      name: 'session.view',
      description: 'View user sessions',
      category: 'Session Management',
    },
    {
      name: 'session.revoke',
      description: 'Revoke user sessions',
      category: 'Session Management',
    },
    {
      name: 'session.view.all',
      description: 'View all users sessions',
      category: 'Session Management',
    },

    // System Permissions
    {
      name: 'system.settings.view',
      description: 'View system settings',
      category: 'System',
    },
    {
      name: 'system.settings.update',
      description: 'Update system settings',
      category: 'System',
    },
    {
      name: 'system.logs.view',
      description: 'View system logs',
      category: 'System',
    },
    {
      name: 'system.backup',
      description: 'Create system backups',
      category: 'System',
    },

    // Service Categories
    {
      name: 'service.category.create',
      description: 'Create service categories',
      category: 'Service Categories',
    },
    {
      name: 'service.category.update',
      description: 'Update service categories',
      category: 'Service Categories',
    },
    {
      name: 'service.category.delete',
      description: 'Delete service categories',
      category: 'Service Categories',
    },
    {
      name: 'service.category.view',
      description: 'View service categories',
      category: 'Service Categories',
    },

    // Report Permissions
    {
      name: 'report.view',
      description: 'View reports',
      category: 'Reports',
    },
    {
      name: 'report.create',
      description: 'Create reports',
      category: 'Reports',
    },
    {
      name: 'report.export',
      description: 'Export reports',
      category: 'Reports',
    },

    // Audit Log Permissions
    {
      name: 'audit.view',
      description: 'View audit logs',
      category: 'Audit',
    },
    {
      name: 'audit.export',
      description: 'Export audit logs',
      category: 'Audit',
    },
  ];

  // Insert permissions
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: {
        description: permission.description,
      },
      create: {
        name: permission.name,
        description: permission.description,
      },
    });
  }

  console.log(`✅ ${permissions.length} permissions seeded successfully`);
}


async function seedRoles() {
  console.log('🌱 Seeding roles...');

  const roles = [
    {
      name: 'SUPER_ADMIN',
      description: 'Super Administrator with all system permissions',
    },
    {
      name: 'ADMIN',
      description: 'Administrator with user and role management permissions',
    },
    {
      name: 'MANAGER',
      description: 'Manager with limited user management permissions',
    },
    {
      name: 'USER',
      description: 'Regular user with basic permissions',
    },
    {
      name: 'VIEWER',
      description: 'View-only access to user information',
    },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {
        description: role.description,
      },
      create: {
        name: role.name,
        description: role.description,
      },
    });
  }

  console.log(`✅ ${roles.length} roles seeded successfully`);
}

async function assignPermissionsToRoles() {
  console.log('🌱 Assigning permissions to roles...');

  // Get all roles
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const managerRole = await prisma.role.findUnique({ where: { name: 'MANAGER' } });
  const viewerRole = await prisma.role.findUnique({ where: { name: 'VIEWER' } });

  // SUPER_ADMIN gets ALL permissions
  if (superAdminRole) {
    const allPermissions = await prisma.permission.findMany();
    for (const permission of allPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: superAdminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      });
    }
    console.log(`✅ Assigned ${allPermissions.length} permissions to SUPER_ADMIN`);
  }

  // ADMIN gets user, role, permission, package, and service management permissions
  if (adminRole) {
    const adminPermissions = await prisma.permission.findMany({
      where: {
        name: {
          in: [
            // User Management
            'user.view',
            'user.create',
            'user.update',
            'user.update.status',
            'user.delete',
            // Role Management
            'role.view',
            'role.create',
            'role.update',
            // Permission Management
            'permission.view',
            'permission.assign',
            'permission.revoke',
            // Package Management
            'package.view',
            'package.create',
            'package.update',
            'package.delete',
            // Service Management ✅ ADDED
            'service.view',
            'service.create',
            'service.update',
            'service.delete',
            'service.category.create',
            'service.category.update',
            'service.category.delete',
            'service.category.view',
            // Session Management
            'session.view',
            'session.view.all',
            'session.revoke',
            // Reports & Audit
            'report.view',
            'audit.view',
          ],
        },
      },
    });

    for (const permission of adminPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: adminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      });
    }
    console.log(`✅ Assigned ${adminPermissions.length} permissions to ADMIN`);
  }

  // MANAGER gets limited user management and view permissions
  if (managerRole) {
    const managerPermissions = await prisma.permission.findMany({
      where: {
        name: {
          in: [
            'user.view',
            'user.update',
            'user.update.status',
            'role.view',
            'package.view',
            'service.view',    // ✅ ADDED - Managers can view services
            'session.view',
            'report.view',
          ],
        },
      },
    });

    for (const permission of managerPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: managerRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: managerRole.id,
          permissionId: permission.id,
        },
      });
    }
    console.log(`✅ Assigned ${managerPermissions.length} permissions to MANAGER`);
  }

  // VIEWER gets only view permissions
  if (viewerRole) {
    const viewerPermissions = await prisma.permission.findMany({
      where: {
        name: {
          in: [
            'user.view',
            'role.view',
            'permission.view',
            'package.view',
            'service.view',    // ✅ ADDED - Viewers can view services
            'report.view',
          ],
        },
      },
    });

    for (const permission of viewerPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: viewerRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: viewerRole.id,
          permissionId: permission.id,
        },
      });
    }
    console.log(`✅ Assigned ${viewerPermissions.length} permissions to VIEWER`);
  }
}


async function seedPackages() {
  console.log('🌱 Seeding packages...');

  const packages = [
    {
      name: 'IFZA Free Zone',
      price: 12900,
      period: 'year',
      description: 'Best for startups and freelancers in Dubai',
      features: [
        'Flexible license categories',
        '100% ownership & repatriation',
        'No paid-up capital required',
        'Quick & digital setup process',
        'Strategically located in Dubai',
      ],
      buttonText: 'Get Started Today!',
      showOnHomepage: true,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'All Inclusive Dubai Freezone',
      price: 19900,
      period: 'year',
      description: 'Most Popular',
      features: [
        'One Visa Package',
        '100% Business Ownership',
        'LLC License',
        'Including One Visa',
        'Co-working Space',
        'Banking Account Opening',
        'Free VAT Consultation',
        'Dedicated Account Manager',
      ],
      buttonText: 'Get Started Today!',
      showOnHomepage: true,
      mostPopular: true,
      badge: 'Most Popular',
      isActive: true,

    },
    {
      name: 'Mainland',
      price: 18500,
      period: 'year',
      description: 'Perfect for businesses operating in UAE mainland',
      features: [
        '100% Business Ownership',
        'Investor Visa Options Available',
        'Banking Account Opening',
        'FREE VAT Consultation',
        'License Approval in 24hrs',
        'Dedicated Account Manager',
      ],
      buttonText: 'Get Started Today!',
      showOnHomepage: true,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterpssrise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterssprise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterpssrise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprissse Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterpssrise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterpssrise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprssise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprssise Package',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprise Passckage',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprise Packagssse',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprise Packagess',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
    {
      name: 'Enterprise Packages',
      price: 25000,
      period: 'year',
      description: 'Perfect for large businesses with custom requirements',
      features: [
        '100% Business Ownership',
        'Multiple Visa Options',
        'Priority Banking Account Opening',
        'FREE VAT Consultation',
        'Express License Approval',
        'Premium Dedicated Account Manager',
        'Custom Office Space Solutions',
      ],
      buttonText: 'Contact Us',
      showOnHomepage: false,
      mostPopular: false,
      isActive: true,

    },
  ];

  for (const pkg of packages) {
    await prisma.package.upsert({
      where: { name: pkg.name },
      update: pkg,
      create: pkg,
    });
  }

  console.log(`✅ ${packages.length} packages seeded successfully`);
}

async function seedServices() {
  console.log('🌱 Seeding services...');

  const services = [
    {
      icon: 'ph:buildings',
      title: 'UAE Company Formation',
      subtitle: 'Business setup',
      description: 'Set up mainland & free zone companies with full compliance.',
      href: '#uae-company-formation',
      isActive: true,

    },
    {
      icon: 'mdi:file-document-edit-outline',
      title: 'Trade License & Documentation',
      subtitle: 'Licensing',
      description: 'Quick licensing and robust documentation so you stay worry-free.',
      href: '#trade-license',
      isActive: true,

    },
    {
      icon: 'ph:handshake',
      title: 'PRO Services',
      subtitle: 'Government liaison',
      description: 'Government liaison and legal procedures made easy.',
      href: '#pro-services',
      isActive: true,

    },
    {
      icon: 'mdi:calculator-variant-outline',
      title: 'VAT, TAX & Accounting',
      subtitle: 'Finance',
      description: 'Experts for VAT compliance, tax planning & financial performance.',
      href: '#vat-tax-accounting',
      isActive: true,

    },
    {
      icon: 'ic:round-assured-workload',
      title: 'UAE Golden Visa',
      subtitle: 'Residency',
      description: 'Secure your 10-year residency with zero hassle.',
      href: '#golden-visa',
      isActive: true,

    },
    {
      icon: 'mdi:account-check-outline',
      title: 'Local Sponsorship',
      subtitle: 'Compliance',
      description: 'Trusted sponsors to comply with UAE requirements.',
      href: '#local-sponsorship',
      isActive: true,

    },
    {
      icon: 'mdi:bank-outline',
      title: 'Banking & Compliance',
      subtitle: 'Banking',
      description: 'Bank account opening and regulatory compliance support.',
      href: '#banking-compliance',
      isActive: true,

    },
    {
      icon: 'mdi:clipboard-check-outline',
      title: 'Company Auditing',
      subtitle: 'Auditing',
      description: 'Accurate auditing for optimal financial health.',
      href: '#company-auditing',
      isActive: true,

    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { title: service.title },
      update: service,
      create: service,
    });
  }

  console.log(`✅ ${services.length} services seeded successfully`);
}


async function main() {
  try {
    await seedPermissions();
    await seedRoles();
    await assignPermissionsToRoles();
    await seedPackages();
    await seedServices();
    console.log('\n✅ All seeds completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
