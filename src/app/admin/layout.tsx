import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Админка", template: "%s — Sagarti Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="admin-ui min-h-screen bg-white text-neutral-950">
      {children}
    </div>
  );
}
