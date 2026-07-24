import Link from "next/link";

type Breadcrumb = {
  label: string;
  href?: string;
};

export function Breadcrumbs({ items, className = "" }: { items: Breadcrumb[]; className?: string }) {
  return (
    <div className={`hidden sm:block ${className}`}>
    <nav aria-label="Хлебные крошки">
      <ol className="flex max-w-full flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-neutral-500 sm:text-sm">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href} className="break-words transition hover:text-black">
                {item.label}
              </Link>
            ) : (
              <span className="break-words text-black" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
    </div>
  );
}
