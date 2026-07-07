import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CompositionForm } from "@/components/admin/composition-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewCompositionPage() {
  const collections = await prisma.collection.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader
        eyebrow="Композиции"
        title="Новая композиция"
        description="Заполните основные данные и добавьте элементы, участвующие в расчёте."
      />
      {collections.length > 0 ? (
        <CompositionForm collections={collections} />
      ) : (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Сначала создайте хотя бы одну коллекцию.
          <Link href="/admin/collections/new" className="mt-4 block font-semibold underline">
            Создать коллекцию
          </Link>
        </div>
      )}
    </main>
  );
}
