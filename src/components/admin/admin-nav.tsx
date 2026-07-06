import Link from "next/link";

const links = [
  { href: "/admin", label: "Обзор" },
  { href: "/admin/collections", label: "Коллекции" },
  { href: "/admin/compositions", label: "Композиции" },
];

export function AdminNav() {
  return (
    <header className="border-b border-slate-800 bg-slate-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-500 font-bold text-emerald-950">
              S
            </span>
            <span>
              <span className="block font-semibold tracking-tight">Sagarti Admin</span>
              <span className="block text-xs text-slate-400">Локальная MVP-панель</span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:border-slate-500 hover:text-white lg:hidden"
          >
            На сайт
          </Link>
        </div>

        <nav className="flex max-w-full gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Админка">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/"
            className="hidden shrink-0 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white lg:block"
          >
            Открыть сайт ↗
          </Link>
        </nav>
      </div>
    </header>
  );
}
