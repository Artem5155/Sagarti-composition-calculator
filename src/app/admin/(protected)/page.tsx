import Link from "next/link";

import { deleteCollectionAction } from "@/actions/collections";
import { DeleteEntityButton } from "@/components/admin/delete-entity-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const collections = await prisma.collection.findMany({
    orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      imageUrl: true,
      isActive: true,
      description: true,
      _count: { select: { compositions: true } },
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader
        title="Коллекции"
        description="Выберите коллекцию, чтобы управлять её композициями и точками крепления."
        action={{ href: "/admin/collections/new", label: "+ Добавить коллекцию" }}
      />

      {collections.length > 0 ? (
        <section className="admin-surface mt-8 overflow-hidden">
          <div className="hidden grid-cols-[4rem_1fr_0.8fr_auto_auto] gap-4 border-b border-neutral-200 bg-[#fbfaf7] px-6 py-4 text-xs font-medium uppercase tracking-wider text-neutral-500 md:grid">
            <span>Обложка</span>
            <span>Название</span>
            <span>Slug</span>
            <span>Композиции</span>
            <span className="w-44" />
          </div>
          <div className="divide-y divide-neutral-200">
            {collections.map((collection) => (
              <article key={collection.id} className="grid gap-4 px-5 py-5 transition hover:bg-neutral-50 md:grid-cols-[4rem_1fr_0.8fr_auto_auto] md:items-center md:px-6">
                <div className="hidden aspect-square overflow-hidden rounded-xl bg-[#e9e5dc] md:block">
                  {collection.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={collection.imageUrl} alt="" className="size-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words font-medium text-neutral-950">{collection.name}</h2>
                    {!collection.isActive ? <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600">Неактивна</span> : null}
                  </div>
                  {collection.description ? <p className="mt-1 line-clamp-1 text-sm text-neutral-500 md:hidden">{collection.description}</p> : null}
                  <p className="mt-1 break-all text-xs text-neutral-500 md:hidden">{collection.slug}</p>
                </div>
                <span className="hidden break-all text-sm text-neutral-600 md:block">{collection.slug}</span>
                <span className="text-sm text-neutral-500">{collection._count.compositions} комп.</span>
                <div className="flex flex-col gap-1 sm:flex-row md:justify-end">
                <Link href={`/admin/collections/${collection.id}`} className="admin-secondary-button w-full md:w-28">
                  Открыть
                </Link>
                <DeleteEntityButton action={deleteCollectionAction.bind(null, collection.id)} entityName={collection.name} />
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section className="empty-panel mt-8">
          <p className="font-medium text-neutral-950">Коллекций пока нет</p>
          <Link href="/admin/collections/new" className="primary-pill mt-5">Добавить коллекцию</Link>
        </section>
      )}
    </main>
  );
}
