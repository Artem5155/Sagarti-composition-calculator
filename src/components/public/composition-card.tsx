import Link from "next/link";

import { CatalogImage } from "./catalog-image";

type CompositionCardProps = {
  collectionSlug: string;
  composition: {
    name: string;
    slug: string;
    description: string | null;
    previewImageUrl: string | null;
    _count: { elements: number };
  };
};

export function CompositionCard({ collectionSlug, composition }: CompositionCardProps) {
  return (
    <Link
      href={`/collections/${collectionSlug}/compositions/${composition.slug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      <CatalogImage imageUrl={composition.previewImageUrl} alt={composition.name} compact />
      <div className="mt-5 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="eyebrow">{composition._count.elements} элементов</p>
          <h2 className="serif-display mt-2 break-words text-4xl text-black sm:text-5xl">
            {composition.name}
          </h2>
          <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-6 text-neutral-600">
            {composition.description || "Откройте композицию для расчёта подвесов."}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-black">
            Рассчитать подвесы
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
