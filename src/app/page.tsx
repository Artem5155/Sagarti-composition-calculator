export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-16 sm:px-10">
      <section className="max-w-3xl rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_24px_80px_rgba(35,61,56,0.12)] backdrop-blur sm:p-12">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-emerald-700">
          Sagarti
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
          Каркас калькулятора готов
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          Next.js, TypeScript, Tailwind CSS и Prisma подготовлены. Каталог,
          калькулятор и административная часть появятся на следующем этапе.
        </p>
        <div className="mt-8 inline-flex rounded-full bg-emerald-950 px-5 py-2.5 text-sm font-medium text-white">
          Первый этап
        </div>
      </section>
    </main>
  );
}
