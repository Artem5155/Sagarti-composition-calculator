import Link from "next/link";

import { RegisterForm } from "@/components/admin/register-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminRegisterPage() {
  const registrationIsOpen = (await prisma.admin.count()) === 0;

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-9">
        <Link href="/" className="inline-flex items-center gap-3 text-emerald-900">
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-700 font-bold text-white">S</span>
          <span className="font-semibold">Sagarti Admin</span>
        </Link>

        {registrationIsOpen ? (
          <>
            <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Первый запуск
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Создание администратора
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Эта форма доступна только до создания первого администратора.
            </p>
            <RegisterForm />
          </>
        ) : (
          <div className="mt-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Регистрация</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Регистрация закрыта
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Администратор уже создан. Используйте существующий аккаунт для входа.
            </p>
            <Link
              href="/admin/login"
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              Перейти ко входу
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
