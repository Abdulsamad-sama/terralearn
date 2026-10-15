import { PrismaClient, ProgramType, ContentType, ContentStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seeding...');

  // 1. Create a Program
  const program = await prisma.program.upsert({
    where: { slug: 'environmental-heroes' },
    update: {},
    create: {
      title: 'Environmental Heroes',
      slug: 'environmental-heroes',
      type: ProgramType.COURSE,
      description: 'A comprehensive program teaching young minds about environmental conservation and action in their local communities.',
      targetAudience: 'Ages 8-14',
      launchText: 'Coming Soon',
      published: true,
    },
  });

  console.log(`Program created: ${program.title}`);

  // 2. Create sample Topic
  const topic = await prisma.topic.upsert({
    where: { slug: 'climate-action' },
    update: {},
    create: {
      name: 'Climate Action',
      slug: 'climate-action',
      description: 'Stories and guides on climate change and community action.',
    },
  });

  console.log(`Topic created: ${topic.name}`);

  // 3. Create sample Content
  const content = await prisma.content.upsert({
    where: { slug: 'understanding-recycling' },
    update: {},
    create: {
      title: 'Understanding Recycling',
      slug: 'understanding-recycling',
      type: ContentType.VIDEO,
      status: ContentStatus.PUBLISHED,
      excerpt: 'Learn how recycling works and why sorting waste matters.',
      publishedAt: new Date(),
      topics: {
        create: [
          {
            topic: { connect: { id: topic.id } },
          },
        ],
      },
    },
  });

  // 4. Create published team profiles for the About page.
  await prisma.teamMember.createMany({
    data: [
      {
        name: 'Amina Okafor',
        roleTitle: 'Executive Director',
        bio: 'Amina leads TerraLearn’s mission to make environmental education engaging, culturally grounded, and action-oriented for African youth.',
        published: true,
        sortOrder: 1,
      },
      {
        name: 'Tariq Bello',
        roleTitle: 'Head of Storytelling',
        bio: 'Tariq shapes editorial direction and creates story-led learning experiences that connect complex ideas to everyday life.',
        published: true,
        sortOrder: 2,
      },
      {
        name: 'Ngozi Eze',
        roleTitle: 'Partnerships Lead',
        bio: 'Ngozi works with educators, schools, and organizations to bring relevant learning experiences into communities across the continent.',
        published: true,
        sortOrder: 3,
      },
    ],
    skipDuplicates: true,
  });

  console.log(`Content created: ${content.title}`);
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
