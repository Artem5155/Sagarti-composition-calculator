import Image from "next/image";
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
    <main className="grid min-h-screen place-items-center px-4 py-10 sm:py-16">
      <section className="admin-surface w-full max-w-md p-6 sm:p-9">
        <Link href="/" className="inline-flex items-center gap-3">
          <Image src="/brand/logo.png" alt="Sagarti" width={40} height={40} className="size-10 rounded-full object-cover" priority />
          <span>
            <span className="block font-semibold tracking-tight">Sagarti</span>
            <span className="block text-xs text-neutral-500">Администрирование</span>
          </span>
        </Link>
        <p className="eyebrow mt-10">Вход</p>
        <h1 className="serif-display mt-3 text-5xl text-neutral-950 sm:text-6xl">Добро пожаловать</h1>
        <p className="mt-4 text-sm leading-6 text-neutral-600">
          Войдите, чтобы управлять коллекциями и композициями.
        </p>

        <LoginForm />

        {registrationIsOpen ? (
          <p className="mt-6 text-center text-sm text-neutral-600">
            Администратор ещё не создан.{" "}
            <Link href="/admin/register" className="font-medium text-neutral-950 underline underline-offset-4 hover:text-neutral-600">
              Зарегистрироваться
            </Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
