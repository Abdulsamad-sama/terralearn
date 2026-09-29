import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seeding...');

  // 1. Create a generic Program
  const program = await prisma.program.upsert({
    where: { slug: 'environmental-heroes' },
    update: {},
    create: {
      name: 'Environmental Heroes',
      slug: 'environmental-heroes',
      description: 'A comprehensive program teaching young minds about environmental conservation and action in their local communities.',
      status: 'OPEN',
      lessons: {
        create: [
          {
            title: 'Welcome to the Program',
            slug: 'welcome',
            description: 'An introduction to what we will learn.',
            content: 'Welcome to the Environmental Heroes program! We are excited to have you here.',
            orderIndex: 0,
            published: true,
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
          },
          {
            title: 'Understanding Ecosystems',
            slug: 'understanding-ecosystems',
            description: 'Learn the basics of how ecosystems function.',
            content: 'An ecosystem is a geographic area where plants, animals, and other organisms, as well as weather and landscape, work together to form a bubble of life.',
            orderIndex: 1,
            published: true,
          },
          {
            title: 'Waste and Recycling',
            slug: 'waste-and-recycling',
            description: 'How to manage waste effectively.',
            content: 'Reduce, reuse, recycle!',
            orderIndex: 2,
            published: true,
          }
        ]
      }
    },
  });

  console.log(`Program created: ${program.name}`);

  // 2. Create a test School
  const school = await prisma.school.upsert({
    where: { code: 'TEST-SCHOOL-001' },
    update: {},
    create: {
      name: 'TerraLearn Test Academy',
      code: 'TEST-SCHOOL-001',
      contactEmail: 'admin@testacademy.edu',
    },
  });

  console.log(`School created: ${school.name}`);

  // 3. Create an Access Code for the school
  const accessCode = await prisma.accessCode.upsert({
    where: { codeHash: 'test-access-code-123' },
    update: {},
    create: {
      schoolId: school.id,
      codeHash: 'test-access-code-123',
      maxUses: 100,
      active: true,
    }
  });

  console.log(`Access Code created for school: ${accessCode.codeHash}`);

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
