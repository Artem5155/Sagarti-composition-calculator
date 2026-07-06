import { SiteHeader } from "@/components/public/site-header";

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      {children}
      <footer className="border-t border-emerald-950/10 bg-white/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:px-8 lg:px-10">
          <span className="font-semibold text-emerald-950">Sagarti</span>
          <span>Калькулятор подвесов декоративных композиций</span>
        </div>
      </footer>
    </>
  );
}
