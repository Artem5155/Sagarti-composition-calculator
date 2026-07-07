import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { CatalogImage } from "@/components/public/catalog-image";
import { SuspensionCalculator } from "@/components/public/suspension-calculator";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type CompositionPageProps = {
  params: Promise<{ collectionSlug: string; compositionSlug: string }>;
};

async function findComposition(collectionSlug: string, compositionSlug: string) {
  return prisma.composition.findFirst({
    where: {
      slug: compositionSlug,
      isActive: true,
      collection: {
        is: { slug: collectionSlug, isActive: true },
      },
    },
    select: {
      id: true,
      name: true,
      description: true,
      imageUrl: true,
      collection: { select: { name: true, slug: true } },
      elements: {
        orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
        select: {
          id: true,
          name: true,
          label: true,
          sortOrder: true,
          mountPoints: {
            orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
            select: {
              id: true,
              label: true,
              offsetFromProjectHeightMm: true,
              sortOrder: true,
            },
          },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: CompositionPageProps): Promise<Metadata> {
  const { collectionSlug, compositionSlug } = await params;
  const composition = await findComposition(collectionSlug, compositionSlug);

  return composition
    ? { title: composition.name, description: composition.description || undefined }
    : { title: "Композиция не найдена" };
}

export default async function CompositionPage({ params }: CompositionPageProps) {
  const { collectionSlug, compositionSlug } = await params;
  const composition = await findComposition(collectionSlug, compositionSlug);

  if (!composition) notFound();

  return (
    <main className="mx-auto min-h-[calc(100vh-12rem)] max-w-7xl px-4 py-8 sm:px-8 sm:py-14 lg:px-10">
      <Breadcrumbs
        items={[
          { label: "Коллекции", href: "/" },
          { label: composition.collection.name, href: `/collections/${composition.collection.slug}` },
          { label: composition.name },
        ]}
      />

      <section className="mt-8 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="eyebrow">Шаг 3 · композиция</p>
          <h1 className="mt-3 break-words text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-6xl">
            {composition.name}
          </h1>
          {composition.description ? (
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {composition.description}
            </p>
          ) : null}
          <div className="mt-7 inline-flex max-w-full items-center gap-3 rounded-full border border-emerald-900/10 bg-white/70 px-4 py-2 text-sm text-slate-600">
            <span className="size-2 rounded-full bg-emerald-600" />
            {composition.elements.length} элементов в расчёте
          </div>
        </div>

        <div className="group surface-card">
          <CatalogImage imageUrl={composition.imageUrl} alt={composition.name} />
        </div>
      </section>

      <section className="mt-12 pb-6 sm:mt-20 sm:pb-8">
        <SuspensionCalculator compositionId={composition.id} elements={composition.elements} />
      </section>
    </main>
  );
}
