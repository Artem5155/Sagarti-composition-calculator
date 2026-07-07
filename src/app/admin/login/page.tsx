import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  const registrationIsOpen = (await prisma.admin.count()) === 0;

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-9">
        <Link href="/" className="inline-flex items-center gap-3 text-emerald-900">
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-700 font-bold text-white">S</span>
          <span className="font-semibold">Sagarti Admin</span>
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Вход</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Добро пожаловать</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Войдите, чтобы управлять коллекциями и композициями.
        </p>

        <LoginForm />

        {registrationIsOpen ? (
          <p className="mt-6 text-center text-sm text-slate-500">
            Администратор ещё не создан.{" "}
            <Link href="/admin/register" className="font-semibold text-emerald-700 hover:underline">
              Зарегистрироваться
            </Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
