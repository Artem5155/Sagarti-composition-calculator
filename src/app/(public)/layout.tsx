import { SiteHeader } from "@/components/public/site-header";

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      {children}
      <footer className="border-t border-neutral-200 bg-[#fbfaf7]">
        <div className="mx-auto flex max-w-[116rem] flex-col gap-2 px-4 py-10 text-sm text-neutral-500 sm:px-8 lg:px-10">
          <span className="font-semibold text-black">Sagarti</span>
          <span>Калькулятор подвесов декоративных композиций</span>
        </div>
      </footer>
    </>
  );
}
