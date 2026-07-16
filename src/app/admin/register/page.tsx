import Image from "next/image";
import Link from "next/link";

import { RegisterForm } from "@/components/admin/register-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminRegisterPage() {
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

        {registrationIsOpen ? (
          <>
            <p className="eyebrow mt-10">Первый запуск</p>
            <h1 className="serif-display mt-3 text-5xl text-neutral-950 sm:text-6xl">Создание администратора</h1>
            <p className="mt-4 text-sm leading-6 text-neutral-600">
              Эта форма доступна только до создания первого администратора.
            </p>
            <RegisterForm />
          </>
        ) : (
          <div className="mt-10">
            <p className="eyebrow">Регистрация</p>
            <h1 className="serif-display mt-3 text-5xl text-neutral-950 sm:text-6xl">Регистрация закрыта</h1>
            <p className="mt-4 text-sm leading-6 text-neutral-600">
              Администратор уже создан. Используйте существующий аккаунт для входа.
            </p>
            <Link href="/admin/login" className="primary-pill mt-8 w-full">
              Перейти ко входу
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
