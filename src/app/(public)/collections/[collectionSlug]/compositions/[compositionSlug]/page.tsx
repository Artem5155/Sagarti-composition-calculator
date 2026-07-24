import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { DrawingViewer } from "@/components/public/drawing-viewer";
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
      drawingImageUrl: true,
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
    <main className="min-h-[calc(100vh-12rem)]">
      <section className="mx-auto max-w-[116rem] px-4 pb-10 pt-2 sm:px-8 sm:pb-16 sm:pt-16 lg:px-10">
        <Breadcrumbs
          items={[
            { label: "Коллекции", href: "/" },
            { label: composition.collection.name, href: `/collections/${composition.collection.slug}` },
            { label: composition.name },
          ]}
        />

        <div className="mt-2 grid items-start gap-8 lg:mt-4 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
          <div className="composition-hero text-center lg:text-left">
            <p className="eyebrow">Шаг 3 · композиция</p>
            <h1 className="serif-display mt-3 break-words text-[clamp(3.8rem,8vw,8.5rem)] text-black sm:mt-5">
              {composition.name}
            </h1>
            {composition.description ? (
            <p className="mt-6 max-w-2xl text-base leading-6 text-neutral-600 sm:text-lg sm:leading-7">
                {composition.description}
              </p>
            ) : null}
            <div className="mt-8 inline-flex max-w-full items-center gap-3 rounded-full bg-white px-4 py-2 text-sm text-neutral-700 ring-1 ring-black/8">
              <span className="size-2 rounded-full bg-black" />
              {composition.elements.length} элементов в расчёте
            </div>
          </div>

          {composition.drawingImageUrl ? (
            <DrawingViewer imageUrl={composition.drawingImageUrl} alt={`Чертёж композиции «${composition.name}»`} />
          ) : (
            <div className="grid aspect-[4/3] place-items-center rounded-[1.7rem] border border-dashed border-black/15 bg-[#e9e5dc] p-8 text-center">
              <div>
                <p className="font-medium text-neutral-900">Чертёж пока не загружен</p>
                <p className="mt-2 text-sm leading-6 text-neutral-600">Он появится здесь после добавления администратором.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
        <div className="mx-auto max-w-[116rem]">
          <SuspensionCalculator compositionId={composition.id} elements={composition.elements} />
        </div>
      </section>
    </main>
  );
}
