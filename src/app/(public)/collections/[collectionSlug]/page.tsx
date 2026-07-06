import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { CompositionCard } from "@/components/public/composition-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type CollectionPageProps = {
  params: Promise<{ collectionSlug: string }>;
};

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { collectionSlug } = await params;
  const collection = await prisma.collection.findFirst({
    where: { slug: collectionSlug, isActive: true },
    select: { name: true, description: true },
  });

  return collection
    ? { title: collection.name, description: collection.description || undefined }
    : { title: "Коллекция не найдена" };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { collectionSlug } = await params;
  const collection = await prisma.collection.findFirst({
    where: { slug: collectionSlug, isActive: true },
    select: {
      name: true,
      slug: true,
      description: true,
      compositions: {
        where: { isActive: true },
        orderBy: [{ name: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          imageUrl: true,
          _count: { select: { elements: true } },
        },
      },
    },
  });

  if (!collection) notFound();

  return (
    <main className="mx-auto min-h-[calc(100vh-12rem)] max-w-7xl px-4 py-8 sm:px-8 sm:py-14 lg:px-10">
      <Breadcrumbs items={[{ label: "Коллекции", href: "/" }, { label: collection.name }]} />

      <section className="mt-8 max-w-3xl">
        <p className="eyebrow">Шаг 2 · коллекция</p>
        <h1 className="mt-3 break-words text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-6xl">
          {collection.name}
        </h1>
        {collection.description ? (
          <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">
            {collection.description}
          </p>
        ) : null}
      </section>

      <section className="mt-12">
        <div className="mb-7 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Композиции
          </h2>
          <span className="text-sm text-slate-500">{collection.compositions.length} доступно</span>
        </div>

        {collection.compositions.length > 0 ? (
          <div className="grid gap-6 xl:grid-cols-2">
            {collection.compositions.map((composition) => (
              <CompositionCard
                key={composition.id}
                collectionSlug={collection.slug}
                composition={composition}
              />
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <p className="text-lg font-semibold text-slate-900">Активных композиций пока нет</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Вернитесь позже или выберите другую коллекцию.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
