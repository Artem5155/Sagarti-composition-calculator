import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-white">
      <div className="mx-auto flex h-20 max-w-[116rem] items-center justify-center px-4 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="group flex items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-black/20"
          aria-label="На главную"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.png"
            alt="Sagarti"
            className="h-11 w-auto object-contain transition-transform group-hover:scale-105 sm:h-[3.3rem]"
          />
        </Link>
      </div>
    </header>
  );
}
