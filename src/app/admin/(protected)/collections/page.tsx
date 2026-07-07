import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  const collections = await prisma.collection.findMany({
    orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
      _count: { select: { compositions: true } },
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader
        title="Коллекции"
        description="Разделы, в которых сгруппированы композиции. Удаление в MVP отключено."
        action={{ href: "/admin/collections/new", label: "+ Новая коллекция" }}
      />

      {collections.length > 0 ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden grid-cols-[1fr_1fr_auto_auto] gap-4 border-b border-slate-200 bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 md:grid">
            <span>Название</span>
            <span>Slug</span>
            <span>Композиции</span>
            <span className="w-24" />
          </div>
          <div className="divide-y divide-slate-200">
            {collections.map((collection) => (
              <article
                key={collection.id}
                className="grid gap-4 px-4 py-5 md:grid-cols-[1fr_1fr_auto_auto] md:items-center md:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words font-semibold text-slate-950">{collection.name}</h2>
                    {!collection.isActive ? (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">Неактивна</span>
                    ) : null}
                  </div>
                  <p className="mt-1 break-all text-xs text-slate-500 md:hidden">{collection.slug}</p>
                </div>
                <span className="hidden break-all text-sm text-slate-600 md:block">{collection.slug}</span>
                <span className="text-sm text-slate-500">{collection._count.compositions} комп.</span>
                <Link
                  href={`/admin/collections/${collection.id}/edit`}
                  className="admin-secondary-button w-full md:w-24"
                >
                  Изменить
                </Link>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="font-semibold text-slate-900">Коллекций пока нет</p>
          <Link href="/admin/collections/new" className="mt-4 inline-flex text-sm font-semibold text-emerald-800">
            Создать первую коллекцию →
          </Link>
        </div>
      )}
    </main>
  );
}
