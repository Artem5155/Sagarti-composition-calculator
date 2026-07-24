import { SiteHeader } from "@/components/public/site-header";
import { PublicRouteScroll } from "@/components/public/public-route-scroll";

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="public-ui">
      <PublicRouteScroll />
      <SiteHeader />
      <div className="bg-white">{children}</div>
      <footer className="bg-white">
        <div className="mx-auto flex max-w-[116rem] flex-col gap-2 px-4 py-10 text-sm text-neutral-500 sm:px-8 lg:px-10">
          <span className="serif-display text-2xl text-black">Sagarti</span>
          <span>Калькулятор подвесов декоративных композиций</span>
        </div>
      </footer>
    </div>
  );
}
