import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkUser() {
  try {
    const user = await prisma.user.findFirst({
      where: { email: 'admin@example.com' },
    });
    console.log('Admin User Found:', user);

    const userById = await prisma.user.findUnique({
      where: { id: '00000000-0000-0000-0000-000000000001' },
    });
    console.log('User By Fixed ID Found:', userById);
  } catch (error) {
    console.error('Error fetching user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();