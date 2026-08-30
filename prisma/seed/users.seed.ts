import type { PrismaClient } from '@prisma/client';
import { hash } from 'bcrypt';
import type { RoleName } from './roles.seed';

const DEFAULT_PASSWORD = 'contraseña';

const SEED_USERS: ReadonlyArray<{
  role: RoleName;
  nombre: string;
  apellido: string;
  email: string;
  ci: string;
  telefono: string;
}> = [
  {
    role: 'ADMIN',
    nombre: 'Alicia',
    apellido: 'Administradora',
    email: 'admin@coral.local',
    ci: 'SEED-ADMIN',
    telefono: '70000001',
  },
  {
    role: 'PERSONAL',
    nombre: 'Paola',
    apellido: 'Personal',
    email: 'personal@coral.local',
    ci: 'SEED-PERSONAL',
    telefono: '70000002',
  },
  {
    role: 'LOGISTICA',
    nombre: 'Lucia',
    apellido: 'Logistica',
    email: 'logistica@coral.local',
    ci: 'SEED-LOGISTICA',
    telefono: '70000003',
  },
  {
    role: 'OPERACIONES',
    nombre: 'Oscar',
    apellido: 'Operaciones',
    email: 'operaciones@coral.local',
    ci: 'SEED-OPERACIONES',
    telefono: '70000004',
  },
  {
    role: 'JEFE_GUARDIA',
    nombre: 'Julia',
    apellido: 'Guardia',
    email: 'jefe.guardia@coral.local',
    ci: 'SEED-JEFE-GUARDIA',
    telefono: '70000005',
  },
  {
    role: 'COMANDANTE',
    nombre: 'Carlos',
    apellido: 'Comandante',
    email: 'comandante@coral.local',
    ci: 'SEED-COMANDANTE',
    telefono: '70000006',
  },
  {
    role: 'OPERADOR',
    nombre: 'Olivia',
    apellido: 'Operadora',
    email: 'operador@coral.local',
    ci: 'SEED-OPERADOR',
    telefono: '70000007',
  },
  {
    role: 'VOLUNTARIO',
    nombre: 'Victor',
    apellido: 'Voluntario',
    email: 'voluntario@coral.local',
    ci: 'SEED-VOLUNTARIO',
    telefono: '70000008',
  },
];

export async function seedUsers(
  prisma: PrismaClient,
  roleIds: ReadonlyMap<RoleName, number>,
) {
  const passwordHash = await hash(DEFAULT_PASSWORD, 10);

  for (const data of SEED_USERS) {
    const volunteer = await prisma.voluntario.upsert({
      where: { ci: data.ci },
      update: {
        nombre: data.nombre,
        apellido_paterno: data.apellido,
        telefono: data.telefono,
        correo_personal: data.email,
        estado: 'A',
      },
      create: {
        nombre: data.nombre,
        apellido_paterno: data.apellido,
        ci: data.ci,
        telefono: data.telefono,
        correo_personal: data.email,
        estado: 'A',
      },
    });

    await prisma.usuario.upsert({
      where: { id_voluntario: volunteer.id_voluntario },
      update: {
        email: data.email,
        password: passwordHash,
        estado: 'A',
      },
      create: {
        id_voluntario: volunteer.id_voluntario,
        email: data.email,
        password: passwordHash,
        estado: 'A',
      },
    });

    const roleId = roleIds.get(data.role);
    if (!roleId) {
      throw new Error(`No se encontró el rol ${data.role}`);
    }

    const existingAssignment = await prisma.rolTrayecto.findFirst({
      where: {
        id_rol: roleId,
        d_voluntario: volunteer.id_voluntario,
      },
      orderBy: { id_rolTrayecto: 'asc' },
    });

    if (existingAssignment) {
      await prisma.rolTrayecto.update({
        where: { id_rolTrayecto: existingAssignment.id_rolTrayecto },
        data: {
          fecha: new Date(),
          estado: 'A',
        },
      });
    } else {
      await prisma.rolTrayecto.create({
        data: {
          fecha: new Date(),
          id_rol: roleId,
          d_voluntario: volunteer.id_voluntario,
          estado: 'A',
        },
      });
    }
  }

  return SEED_USERS.map(({ role, email }) => ({
    role,
    email,
    password: DEFAULT_PASSWORD,
  }));
}
