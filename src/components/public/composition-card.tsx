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
    <Link href={`/collections/${collectionSlug}/compositions/${composition.slug}`} className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
      <CatalogImage imageUrl={composition.previewImageUrl} alt={composition.name} compact />
      <div className="mt-4 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <h2 className="serif-display break-words text-3xl text-black transition-colors hover:text-neutral-500 sm:text-4xl">
            {composition.name}
          </h2>
          <p className="eyebrow mt-2">{composition._count.elements} элементов</p>
        </div>
      </div>
    </Link>
  );
}
