import type { PrismaClient } from '@prisma/client';

export const ROLE_NAMES = [
  'ADMIN',
  'PERSONAL',
  'LOGISTICA',
  'OPERACIONES',
  'JEFE_GUARDIA',
  'COMANDANTE',
  'OPERADOR',
  'VOLUNTARIO',
] as const;

export type RoleName = (typeof ROLE_NAMES)[number];

export async function seedRoles(prisma: PrismaClient) {
  const roleIds = new Map<RoleName, number>();

  for (const nombre of ROLE_NAMES) {
    const existingRole = await prisma.rol.findFirst({
      where: { nombre },
      orderBy: { id_rol: 'asc' },
    });

    const role = existingRole
      ? await prisma.rol.update({
          where: { id_rol: existingRole.id_rol },
          data: { estado: 'A' },
        })
      : await prisma.rol.create({
          data: {
            nombre,
            estado: 'A',
          },
        });

    roleIds.set(nombre, role.id_rol);
  }

  return roleIds;
}
