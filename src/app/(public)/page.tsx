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
      <section className="border-b border-emerald-950/10 bg-white/45">
        <div className="mx-auto max-w-7xl px-4 py-11 sm:px-8 sm:py-20 lg:px-10">
          <p className="eyebrow">Каталог Sagarti</p>
          <h1 className="mt-4 max-w-4xl text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-6xl">
            Рассчитайте длину подвесов для вашей композиции
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Выберите коллекцию и композицию, укажите проектную высоту — калькулятор
            подготовит длину каждой верёвочки в миллиметрах.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-16 lg:px-10">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Шаг 1</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Выберите коллекцию
            </h2>
          </div>
          <span className="hidden text-sm text-slate-500 sm:block">
            {collections.length} {getCollectionWord(collections.length)}
          </span>
        </div>

        {collections.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {collections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <p className="text-lg font-semibold text-slate-900">Активных коллекций пока нет</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Когда коллекции появятся, их можно будет выбрать здесь.
            </p>
          </div>
        )}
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
