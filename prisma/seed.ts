import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seedElements = [
  {
    name: "Скат 1",
    label: "skate-1",
    sortOrder: 0,
    mountPoints: [
      { label: "L1", offsetFromProjectHeightMm: 0, sortOrder: 0 },
      { label: "L2", offsetFromProjectHeightMm: 150, sortOrder: 1 },
      { label: "L3", offsetFromProjectHeightMm: 300, sortOrder: 2 },
    ],
  },
  {
    name: "Скат 2",
    label: "skate-2",
    sortOrder: 1,
    mountPoints: [
      { label: "L1", offsetFromProjectHeightMm: 200, sortOrder: 0 },
      { label: "L2", offsetFromProjectHeightMm: 350, sortOrder: 1 },
    ],
  },
  {
    name: "Скат 3",
    label: "skate-3",
    sortOrder: 2,
    mountPoints: [
      { label: "L1", offsetFromProjectHeightMm: 450, sortOrder: 0 },
      { label: "L2", offsetFromProjectHeightMm: 650, sortOrder: 1 },
    ],
  },
];

async function main() {
  const collection = await prisma.collection.upsert({
    where: { slug: "vozdushnye-skaty" },
    update: {
      name: "Воздушные скаты",
      description: "Тестовая коллекция декоративных композиций.",
      isActive: true,
    },
    create: {
      name: "Воздушные скаты",
      slug: "vozdushnye-skaty",
      description: "Тестовая коллекция декоративных композиций.",
      isActive: true,
    },
  });

  const composition = await prisma.composition.upsert({
    where: {
      collectionId_slug: {
        collectionId: collection.id,
        slug: "staya-skatov",
      },
    },
    update: {
      name: "Стая скатов",
      description: "Тестовая композиция с несколькими декоративными скатами и точками крепления.",
      isActive: true,
    },
    create: {
      collectionId: collection.id,
      previewImageUrl: null,
      drawingImageUrl: null,
      name: "Стая скатов",
      slug: "staya-skatov",
      description: "Тестовая композиция с несколькими декоративными скатами и точками крепления.",
      isActive: true,
    },
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.compositionElement.deleteMany({
      where: { compositionId: composition.id },
    });

    for (const element of seedElements) {
      await transaction.compositionElement.create({
        data: {
          compositionId: composition.id,
          name: element.name,
          label: element.label,
          sortOrder: element.sortOrder,
          mountPoints: {
            create: element.mountPoints,
          },
        },
      });
    }
  });

  console.log("Seed completed: Воздушные скаты / Стая скатов");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
