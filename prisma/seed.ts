import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // 1. Seed LineOfService records
  const serviceLines = [
    { name: 'Accounting' },
    { name: 'Consulting' },
    { name: 'Auditing' },
    { name: 'Tax' },
  ];

  const dbServiceLines: Record<string, string> = {};

  for (const line of serviceLines) {
    const upsertedLine = await prisma.lineOfService.upsert({
      where: { name: line.name },
      update: {},
      create: { name: line.name },
    });
    dbServiceLines[line.name] = upsertedLine.id;
    console.log(`Created or found LineOfService: ${line.name}`);
  }

  // 2. Seed Users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      username: 'admin',
      email: 'admin@example.com',
      role: Role.ADMIN,
      lineOfServiceId: null, // Admin has access to all
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      username: 'manager_consulting',
      email: 'manager.consulting@example.com',
      role: Role.MANAGER,
      lineOfServiceId: dbServiceLines['Consulting'],
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      username: 'staff_accounting',
      email: 'staff.accounting@example.com',
      role: Role.STAFF,
      lineOfServiceId: dbServiceLines['Accounting'],
    },
  ];

  for (const user of users) {
    // If user exists, update their role/password/lineOfService
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        password: hashedPassword,
        lineOfServiceId: user.lineOfServiceId,
        role: user.role,
        // Ensure ID is set if it was missing (though upsert update rarely touches ID)
      },
      create: {
        id: user.id,
        username: user.username,
        email: user.email,
        password: hashedPassword,
        role: user.role,
        lineOfServiceId: user.lineOfServiceId,
      },
    });
    console.log(`Created or updated user: ${user.username}`);
  }

  // 3. Seed Clients
  const clientsData = [
    { name: 'Acme Corp', email: 'contact@acme.com', taxId: 'US-123456789' },
    { name: 'Globex Inc', email: 'info@globex.com', taxId: 'US-987654321' },
    { name: 'Soylent Corp', email: 'support@soylent.com', taxId: 'US-456789123' },
    { name: 'Initech', email: 'help@initech.com', taxId: 'US-321654987' },
    { name: 'Umbrella Corp', email: 'virus@umbrella.com', taxId: 'US-789123456' },
    { name: 'Stark Industries', email: 'tony@stark.com', taxId: 'US-159753468' },
    { name: 'Wayne Enterprises', email: 'bruce@wayne.com', taxId: 'US-357159258' },
    { name: 'Cyberdyne Systems', email: 'skynet@cyberdyne.com', taxId: 'US-852852852' },
  ];

  const dbClients: string[] = [];

  for (const client of clientsData) {
    const upsertedClient = await prisma.client.upsert({
      where: { email: client.email }, 
      update: {},
      create: {
        name: client.name,
        email: client.email,
        taxId: client.taxId,
      },
    });
    dbClients.push(upsertedClient.id);
    console.log(`Created or found client: ${client.name}`);
  }

  // 4. Seed Engagements (Linking Clients to Service Lines)
  const engagementsData = [
    {
      clientId: dbClients[0], // Acme Corp
      lineOfServiceId: dbServiceLines['Accounting'],
      status: 'IN_PROGRESS',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-12-31'),
    },
    {
      clientId: dbClients[1], // Globex Inc
      lineOfServiceId: dbServiceLines['Consulting'], 
      status: 'OPEN',
      startDate: new Date('2025-02-01'),
    },
    {
      clientId: dbClients[2], // Soylent Corp
      lineOfServiceId: dbServiceLines['Auditing'],
      status: 'COMPLETED',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
    },
    {
      clientId: dbClients[3], // Initech
      lineOfServiceId: dbServiceLines['Tax'],
      status: 'IN_PROGRESS',
      startDate: new Date('2025-03-15'),
    },
    {
      clientId: dbClients[0], // Acme Corp again
      lineOfServiceId: dbServiceLines['Consulting'],
      status: 'ARCHIVED',
      startDate: new Date('2023-01-01'),
      endDate: new Date('2023-06-01'),
    },
     {
      clientId: dbClients[4], // Umbrella Corp
      lineOfServiceId: dbServiceLines['Accounting'],
      status: 'IN_PROGRESS',
      startDate: new Date('2025-04-01'),
    },
  ];

  for (const engagement of engagementsData) {
    // Check for existing engagement to avoid duplicates on re-run
    const existingEngagement = await prisma.engagement.findFirst({
        where: {
            clientId: engagement.clientId,
            lineOfServiceId: engagement.lineOfServiceId,
            status: engagement.status
        }
    });

    if (!existingEngagement) {
        await prisma.engagement.create({
            data: {
              clientId: engagement.clientId,
              lineOfServiceId: engagement.lineOfServiceId,
              status: engagement.status,
              startDate: engagement.startDate,
              endDate: engagement.endDate,
            },
          });
        console.log(`Created engagement for client ${engagement.clientId} in ${engagement.lineOfServiceId}`);
    } else {
        console.log(`Engagement already exists for client ${engagement.clientId} in ${engagement.lineOfServiceId}`);
    }
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
