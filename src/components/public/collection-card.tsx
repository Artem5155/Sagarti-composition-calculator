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
      className="collection-card group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      <CatalogImage imageUrl={collection.imageUrl} alt={collection.name} compact />
      <div className="mt-4 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="eyebrow">Коллекция</p>
          <h3 className="serif-display mt-2 break-words text-3xl font-normal text-black transition-colors group-hover:text-neutral-500 sm:text-5xl">
            {collection.name}
          </h3>
          <p className="mt-2 line-clamp-2 max-w-xl text-xs leading-5 text-neutral-600 sm:mt-3 sm:text-sm sm:leading-6">
            {collection.description || "Откройте коллекцию, чтобы выбрать композицию."}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-medium text-black">
          {collection._count.compositions} комп.
        </span>
      </div>
    </Link>
  );
}
