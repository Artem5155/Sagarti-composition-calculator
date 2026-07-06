import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
      description: "Тестовая композиция из четырёх элементов.",
      isActive: true,
    },
    create: {
      collectionId: collection.id,
      name: "Стая скатов",
      slug: "staya-skatov",
      description: "Тестовая композиция из четырёх элементов.",
      isActive: true,
    },
  });

  const elements = [
    { label: "L1", offsetFromProjectHeightMm: 0, sortOrder: 0 },
    { label: "L2", offsetFromProjectHeightMm: 250, sortOrder: 1 },
    { label: "L3", offsetFromProjectHeightMm: 500, sortOrder: 2 },
    { label: "L4", offsetFromProjectHeightMm: 750, sortOrder: 3 },
  ];

  await prisma.$transaction(
    elements.map((element) =>
      prisma.compositionElement.upsert({
        where: {
          compositionId_label: {
            compositionId: composition.id,
            label: element.label,
          },
        },
        update: {
          offsetFromProjectHeightMm: element.offsetFromProjectHeightMm,
          sortOrder: element.sortOrder,
        },
        create: {
          compositionId: composition.id,
          ...element,
        },
      }),
    ),
  );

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
