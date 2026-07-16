import { CollectionCard } from "@/components/public/collection-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const collections = await prisma.collection.findMany({
    where: { isActive: true },
    orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
      _count: {
        select: {
          compositions: {
            where: { isActive: true },
          },
        },
      },
    },
  });

  return (
    <main>
      <section className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-[116rem] flex-col justify-center px-4 py-20 sm:px-8 lg:px-10">
        <p className="mx-auto text-center text-xs uppercase tracking-[0.3em] text-neutral-500">
          Каталог Sagarti
        </p>
        <h1 className="serif-display mx-auto mt-8 max-w-6xl text-center text-[clamp(4.1rem,12vw,12.5rem)] text-black">
          Расчёт подвесов
        </h1>
        <p className="mx-auto mt-8 max-w-2xl text-center text-base leading-8 text-neutral-600 sm:text-lg">
          Выберите коллекцию и композицию, укажите проектную высоту — калькулятор подготовит
          длину каждой точки крепления в миллиметрах.
        </p>
        <div className="mt-12 flex justify-center">
          <a href="#collections" className="secondary-pill">
            Перейти к коллекциям
          </a>
        </div>
      </section>

      <section id="collections" className="border-t border-neutral-200 bg-white">
        <div className="mx-auto max-w-[116rem] px-4 py-16 sm:px-8 sm:py-24 lg:px-10">
          <div className="mb-12 flex flex-col gap-5 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Шаг 1</p>
              <h2 className="serif-display mt-4 text-6xl text-black sm:text-8xl lg:text-9xl">
                Коллекции
              </h2>
            </div>
            <span className="text-sm text-neutral-500">
              {collections.length} {getCollectionWord(collections.length)}
            </span>
          </div>

          {collections.length > 0 ? (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
              {collections.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} />
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p className="text-lg font-semibold text-black">Активных коллекций пока нет</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Когда коллекции появятся, их можно будет выбрать здесь.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function getCollectionWord(count: number) {
  const lastTwo = count % 100;
  const last = count % 10;

  if (lastTwo >= 11 && lastTwo <= 14) return "коллекций";
  if (last === 1) return "коллекция";
  if (last >= 2 && last <= 4) return "коллекции";
  return "коллекций";
}
