import type { Metadata } from "next";

import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: { default: "Админка", template: "%s — Sagarti Admin" },
  robots: { index: false, follow: false },
};

// TODO(production): защитить весь /admin и каждую Server Action авторизацией.
export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <AdminNav />
      {children}
    </div>
  );
}
