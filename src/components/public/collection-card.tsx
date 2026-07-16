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
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      <CatalogImage imageUrl={collection.imageUrl} alt={collection.name} compact />
      <div className="mt-5 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="eyebrow">Коллекция</p>
          <h3 className="serif-display mt-2 break-words text-4xl text-black sm:text-5xl">
            {collection.name}
          </h3>
          <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-6 text-neutral-600">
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
