import Image from "next/image";
import Link from "next/link";

import { LogoutButton } from "@/components/admin/logout-button";

export function AdminNav({ adminEmail }: { adminEmail: string }) {
  return (
    <header className="border-b border-neutral-200/80 bg-[#fbfaf7]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-10">
        <Link href="/admin" className="flex min-w-0 items-center gap-3">
          <Image src="/brand/logo.png" alt="Sagarti" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" priority />
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-neutral-100 p-1.5" aria-label="Админка">
          <Link href="/" className="rounded-full px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-white hover:text-black sm:px-3.5 sm:text-sm">
            Открыть сайт ↗
          </Link>
          <span className="hidden max-w-48 truncate px-2 py-2 text-xs text-neutral-500 lg:block" title={adminEmail}>{adminEmail}</span>
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
