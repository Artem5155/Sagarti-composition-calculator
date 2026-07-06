import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CollectionForm } from "@/components/admin/collection-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type EditCollectionPageProps = { params: Promise<{ id: string }> };

export default async function EditCollectionPage({ params }: EditCollectionPageProps) {
  const { id } = await params;
  const collection = await prisma.collection.findUnique({
    where: { id },
    select: { id: true, name: true, slug: true, description: true, imageUrl: true },
  });

  if (!collection) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader eyebrow="Коллекции" title={`Редактирование: ${collection.name}`} />
      <CollectionForm collection={collection} />
    </main>
  );
}
