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
          previewImageUrl: true,
          _count: { select: { elements: true } },
        },
      },
    },
  });

  if (!collection) notFound();

  return (
    <main className="min-h-[calc(100vh-12rem)]">
      <section className="mx-auto max-w-[116rem] px-4 pb-10 pt-2 sm:px-8 sm:pb-16 sm:pt-16 lg:px-10">
        <Breadcrumbs items={[{ label: "Коллекции", href: "/" }, { label: collection.name }]} />

        <div className="collection-hero mx-auto mt-2 max-w-5xl text-center sm:mt-24">
          <p className="eyebrow">Шаг 2 · коллекция</p>
          <h1 className="serif-display mt-3 break-words text-[clamp(3.8rem,8vw,8.5rem)] text-black sm:mt-5">
            {collection.name}
          </h1>
          {collection.description ? (
            <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-neutral-600 sm:text-lg">
              {collection.description}
            </p>
          ) : null}
        </div>
      </section>

      <section className="collection-compositions">
        <div className="mx-auto max-w-[116rem] px-4 py-10 sm:px-8 sm:py-16 lg:px-10">
          <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="serif-display text-3xl text-black sm:text-6xl lg:text-7xl">
              Композиции
            </h2>
            <span className="text-sm text-neutral-500">
              {collection.compositions.length} доступно
            </span>
          </div>

          {collection.compositions.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-8 sm:gap-y-14 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
              <p className="text-lg font-semibold text-black">Активных композиций пока нет</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Вернитесь позже или выберите другую коллекцию.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
