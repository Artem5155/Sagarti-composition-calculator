import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [collectionCount, compositionCount, elementCount] = await prisma.$transaction([
    prisma.collection.count(),
    prisma.composition.count(),
    prisma.compositionElement.count(),
  ]);

  const cards = [
    {
      href: "/admin/collections",
      title: "Коллекции",
      count: collectionCount,
      description: "Создание и редактирование разделов каталога.",
    },
    {
      href: "/admin/compositions",
      title: "Композиции",
      count: compositionCount,
      description: "Параметры композиций и элементы для расчёта.",
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader
        title="Панель управления"
        description="Управляйте данными публичного каталога. Изменения становятся видны после сохранения."
      />

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{card.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">{card.description}</p>
              </div>
              <span className="rounded-xl bg-emerald-100 px-3 py-2 text-xl font-bold text-emerald-900">
                {card.count}
              </span>
            </div>
            <span className="mt-6 inline-flex text-sm font-semibold text-emerald-800">
              Открыть <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Всего элементов</p>
        <p className="mt-2 text-3xl font-semibold text-slate-950">{elementCount}</p>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/collections/new" className="admin-secondary-button">
          + Новая коллекция
        </Link>
        <Link href="/admin/compositions/new" className="admin-secondary-button">
          + Новая композиция
        </Link>
      </section>
    </main>
  );
}
