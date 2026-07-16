import Link from "next/link";

type AdminPageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
};

export function AdminPageHeader({
  eyebrow = "Администрирование",
  title,
  description,
  action,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="serif-display mt-3 break-words text-5xl text-neutral-950 sm:text-6xl">
          {title}
        </h1>
        {description ? <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-600 sm:text-base">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="primary-pill shrink-0"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
