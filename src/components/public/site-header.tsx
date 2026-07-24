"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const isHomePage = usePathname() === "/";

  return (
    <header className="bg-white">
      <div className={`mx-auto flex max-w-[116rem] items-center justify-start px-4 sm:px-8 lg:px-10 ${isHomePage ? "h-24" : "h-20"}`}>
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-black/20"
          aria-label="На главную"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.png"
            alt="Sagarti"
            className={`w-auto object-contain transition-transform group-hover:scale-105 ${isHomePage ? "h-11 sm:h-14" : "h-11 sm:h-[3.3rem]"}`}
          />
          {isHomePage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/sagarti-exact-trace.svg"
                alt="Sagarti"
                className="h-7 w-auto object-contain sm:h-10"
              />
            </>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
