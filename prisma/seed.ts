import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { seedRoles } from './seed/roles.seed';
import { seedUsers } from './seed/users.seed';

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL no está configurada');
  }

  const pool = new Pool({ connectionString });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    const roleIds = await seedRoles(prisma);
    const credentials = await seedUsers(prisma, roleIds);

    console.log('Seed completado. Credenciales creadas:');
    console.table(credentials);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error('No se pudo ejecutar el seed:', error);
  process.exitCode = 1;
});
