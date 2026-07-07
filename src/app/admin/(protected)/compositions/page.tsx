import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCompositionsPage() {
  const compositions = await prisma.composition.findMany({
    orderBy: [{ collection: { name: "asc" } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
      collection: { select: { name: true } },
      _count: { select: { elements: true } },
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader
        title="Композиции"
        description="Композиции каталога и параметры элементов для расчёта. Удаление в MVP отключено."
        action={{ href: "/admin/compositions/new", label: "+ Новая композиция" }}
      />

      {compositions.length > 0 ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden grid-cols-[1fr_1fr_0.8fr_auto_auto] gap-4 border-b border-slate-200 bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:grid">
            <span>Композиция</span>
            <span>Коллекция</span>
            <span>Slug</span>
            <span>Элементы</span>
            <span className="w-24" />
          </div>
          <div className="divide-y divide-slate-200">
            {compositions.map((composition) => (
              <article
                key={composition.id}
                className="grid gap-4 px-4 py-5 lg:grid-cols-[1fr_1fr_0.8fr_auto_auto] lg:items-center lg:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words font-semibold text-slate-950">{composition.name}</h2>
                    {!composition.isActive ? (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">Неактивна</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 lg:hidden">{composition.collection.name}</p>
                </div>
                <span className="hidden text-sm text-slate-600 lg:block">{composition.collection.name}</span>
                <span className="break-all text-xs text-slate-500 lg:text-sm">{composition.slug}</span>
                <span className="text-sm text-slate-500">{composition._count.elements} эл.</span>
                <Link
                  href={`/admin/compositions/${composition.id}/edit`}
                  className="admin-secondary-button w-full lg:w-24"
                >
                  Изменить
                </Link>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="font-semibold text-slate-900">Композиции пока не созданы</p>
          <Link href="/admin/compositions/new" className="mt-4 inline-flex text-sm font-semibold text-emerald-800">
            Создать первую композицию →
          </Link>
        </div>
      )}
    </main>
  );
}
