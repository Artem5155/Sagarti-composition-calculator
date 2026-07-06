import Link from "next/link";

import { CatalogImage } from "./catalog-image";

type CompositionCardProps = {
  collectionSlug: string;
  composition: {
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    _count: { elements: number };
  };
};

export function CompositionCard({ collectionSlug, composition }: CompositionCardProps) {
  return (
    <Link
      href={`/collections/${collectionSlug}/compositions/${composition.slug}`}
      className="group surface-card grid transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_75px_rgba(28,55,49,0.14)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 sm:grid-cols-[15rem_1fr]"
    >
      <CatalogImage imageUrl={composition.imageUrl} alt={composition.name} compact />
      <div className="flex flex-col justify-center p-6 sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
          {composition._count.elements} элементов
        </span>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          {composition.name}
        </h2>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
          {composition.description || "Откройте композицию для расчёта подвесов."}
        </p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
          Рассчитать подвесы
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
