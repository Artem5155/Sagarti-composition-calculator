import Link from "next/link";
import { notFound } from "next/navigation";

import { deleteCollectionAction } from "@/actions/collections";
import { deleteCompositionAction } from "@/actions/compositions";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DeleteEntityButton } from "@/components/admin/delete-entity-button";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type CollectionAdminPageProps = { params: Promise<{ id: string }> };

export default async function CollectionAdminPage({ params }: CollectionAdminPageProps) {
  const { id } = await params;
  const collection = await prisma.collection.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      isActive: true,
      compositions: {
        orderBy: [{ name: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          previewImageUrl: true,
          drawingImageUrl: true,
          isActive: true,
          _count: { select: { elements: true } },
        },
      },
    },
  });

  if (!collection) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <Link href="/admin" className="mb-8 inline-flex text-sm text-neutral-600 transition hover:text-black">← Все коллекции</Link>
      <AdminPageHeader
        eyebrow="Коллекция"
        title={collection.name}
        description={collection.description || "Описание коллекции пока не добавлено."}
        action={{ href: `/admin/collections/${collection.id}/edit`, label: "Редактировать коллекцию" }}
      />

      <section className="admin-surface mt-8 p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="eyebrow">Slug</p>
            <p className="mt-2 break-all text-sm text-neutral-800">{collection.slug}</p>
          </div>
          <div>
            <p className="eyebrow">Статус</p>
            <p className="mt-2 text-sm text-neutral-800">{collection.isActive ? "Активна в публичном каталоге" : "Неактивна"}</p>
          </div>
          <div className="flex items-end sm:justify-end">
            <DeleteEntityButton action={deleteCollectionAction.bind(null, collection.id)} entityName={collection.name} />
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Композиции</p>
            <h2 className="serif-display mt-3 text-4xl text-neutral-950 sm:text-5xl">Композиции коллекции</h2>
          </div>
          <Link href={`/admin/collections/${collection.id}/compositions/new`} className="primary-pill shrink-0">+ Добавить композицию</Link>
        </div>

        {collection.compositions.length > 0 ? (
          <div className="admin-surface mt-7 overflow-hidden">
            <div className="divide-y divide-neutral-200">
              {collection.compositions.map((composition) => (
                <article key={composition.id} className="grid gap-4 px-5 py-5 transition hover:bg-neutral-50 md:grid-cols-[auto_1fr_auto] md:items-center md:px-6">
                  <div className="flex gap-2">
                    <ImageThumbnail imageUrl={composition.previewImageUrl} label="Фото для карточки" />
                    <ImageThumbnail imageUrl={composition.drawingImageUrl} label="Чертёж композиции" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-neutral-950">{composition.name}</h3>
                      {!composition.isActive ? <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600">Неактивна</span> : null}
                    </div>
                    <p className="mt-1 break-all text-xs text-neutral-500">{composition.slug} · {composition._count.elements} эл.</p>
                    {composition.description ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-600">{composition.description}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    <Link href={`/admin/compositions/${composition.id}/edit`} className="admin-secondary-button px-4 py-2.5">Редактировать</Link>
                    <DeleteEntityButton action={deleteCompositionAction.bind(null, composition.id)} entityName={composition.name} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-panel mt-7">
            <p className="font-medium text-neutral-950">В этой коллекции пока нет композиций</p>
            <Link href={`/admin/collections/${collection.id}/compositions/new`} className="primary-pill mt-5">Добавить композицию</Link>
          </div>
        )}
      </section>
    </main>
  );
}

function ImageThumbnail({ imageUrl, label }: { imageUrl: string | null; label: string }) {
  return (
    <div className="size-14 overflow-hidden rounded-xl bg-[#e9e5dc]" title={imageUrl ? label : `${label}: не загружен`}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt={label} className="size-full object-contain p-1" />
      ) : (
        <span className="grid size-full place-items-center text-[10px] text-neutral-500">Нет</span>
      )}
    </div>
  );
}
