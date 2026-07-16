import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CompositionForm } from "@/components/admin/composition-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type NewCompositionInCollectionPageProps = { params: Promise<{ id: string }> };

export default async function NewCompositionInCollectionPage({ params }: NewCompositionInCollectionPageProps) {
  const { id } = await params;
  const collection = await prisma.collection.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!collection) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <Link href={`/admin/collections/${collection.id}`} className="mb-8 inline-flex text-sm text-neutral-600 transition hover:text-black">← {collection.name}</Link>
      <AdminPageHeader
        eyebrow="Композиция"
        title="Новая композиция"
        description={`Композиция будет добавлена в коллекцию «${collection.name}».`}
      />
      <CompositionForm collections={[collection]} fixedCollection={collection} />
    </main>
  );
}
