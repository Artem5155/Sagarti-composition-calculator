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
      <section className="mx-auto flex max-w-[116rem] flex-col justify-center px-4 pb-8 pt-2 sm:px-8 sm:py-12 lg:min-h-[44svh] lg:py-8">
        <p className="hidden mx-auto text-center text-xs uppercase tracking-[0.3em] text-neutral-500">
          Каталог Sagarti
        </p>
        <h1 className="serif-display mx-auto mt-2 max-w-6xl text-center text-[clamp(3.8rem,8vw,8.5rem)] text-black sm:mt-8">
          Расчёт подвесов
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-neutral-600 sm:mt-8 sm:text-lg sm:leading-8">
          Выберите коллекцию и композицию, укажите проектную высоту — калькулятор подготовит
          длину каждой точки крепления в миллиметрах.
        </p>
        <div className="hidden mt-12 justify-center">
          <a href="#collections" className="secondary-pill">
            Перейти к коллекциям
          </a>
        </div>
      </section>

      <section className="home-collections">
        <div className="mx-auto max-w-[116rem] px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
          <div className="mb-7 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Шаг 1</p>
              <h2 className="serif-display mt-4 text-3xl text-black sm:text-6xl lg:text-7xl">
                Коллекции
              </h2>
            </div>
            <span className="text-sm text-neutral-500">
              {collections.length} {getCollectionWord(collections.length)}
            </span>
          </div>

          {collections.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-8 sm:gap-y-14 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
