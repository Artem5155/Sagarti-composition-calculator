import Link from "next/link";

import { CatalogImage } from "./catalog-image";

type CollectionCardProps = {
  collection: {
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    _count: { compositions: number };
  };
};

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="group surface-card flex h-full flex-col transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_75px_rgba(28,55,49,0.14)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
    >
      <CatalogImage imageUrl={collection.imageUrl} alt={collection.name} compact />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Коллекция
          </span>
          <span className="rounded-full bg-emerald-950/6 px-3 py-1 text-xs text-emerald-900">
            {collection._count.compositions} комп.
          </span>
        </div>
        <h3 className="text-2xl font-semibold tracking-tight text-slate-950">{collection.name}</h3>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
          {collection.description || "Откройте коллекцию, чтобы выбрать композицию."}
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
          Смотреть композиции
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
