import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-[#f5f3ee]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-8 lg:px-10">
        <Link href="/" className="group flex items-center gap-3" aria-label="Sagarti — на главную">
          <span className="grid size-10 place-items-center rounded-full bg-emerald-950 text-sm font-bold tracking-wide text-white transition-transform group-hover:scale-105">
            S
          </span>
          <span>
            <span className="block text-lg font-semibold leading-none tracking-tight text-emerald-950">
              Sagarti
            </span>
            <span className="mt-1 hidden text-xs text-slate-500 sm:block">Калькулятор подвесов</span>
          </span>
        </Link>

        <Link
          href="/"
          className="shrink-0 rounded-full border border-emerald-900/15 bg-white/70 px-3.5 py-2 text-sm font-medium text-emerald-950 transition hover:border-emerald-800/30 hover:bg-white sm:px-4"
        >
          <span className="sm:hidden">Каталог</span>
          <span className="hidden sm:inline">Коллекции</span>
        </Link>
      </div>
    </header>
  );
}
