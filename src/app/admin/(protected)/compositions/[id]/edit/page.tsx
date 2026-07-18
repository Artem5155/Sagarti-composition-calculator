import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CompositionForm } from "@/components/admin/composition-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type EditCompositionPageProps = { params: Promise<{ id: string }> };

export default async function EditCompositionPage({ params }: EditCompositionPageProps) {
  const { id } = await params;
  const [composition, collections] = await Promise.all([
    prisma.composition.findUnique({
      where: { id },
      select: {
        id: true,
        collectionId: true,
        name: true,
        slug: true,
        description: true,
        previewImageUrl: true,
        drawingImageUrl: true,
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
    }),
    prisma.collection.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!composition) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader eyebrow="Композиции" title={`Редактирование: ${composition.name}`} />
      <CompositionForm composition={composition} collections={collections} />
    </main>
  );
}
