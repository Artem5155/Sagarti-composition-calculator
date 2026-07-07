"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import {
  createAdminSession,
  destroyCurrentAdminSession,
  removeExpiredAdminSessions,
} from "@/lib/auth";
import {
  authErrorState,
  loginSchema,
  registerSchema,
  type AuthActionState,
} from "@/lib/auth-validation";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

const PRIMARY_ADMIN_ID = "primary-admin";

export async function registerAdminAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return authErrorState(parsed.error);

  if ((await prisma.admin.count()) > 0) {
    return { message: "Регистрация закрыта: администратор уже создан." };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  try {
    await prisma.$transaction(
      async (transaction) => {
        if ((await transaction.admin.count()) > 0) {
          throw new RegistrationClosedError();
        }

        await transaction.admin.create({
          data: {
            id: PRIMARY_ADMIN_ID,
            email: parsed.data.email,
            passwordHash,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (
      error instanceof RegistrationClosedError ||
      (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
    ) {
      return { message: "Регистрация закрыта: администратор уже создан." };
    }

    console.error("Admin registration failed", error);
    return { message: "Не удалось создать администратора. Попробуйте ещё раз." };
  }

  await createAdminSession(PRIMARY_ADMIN_ID);
  redirect("/admin");
}

export async function loginAdminAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return authErrorState(parsed.error);

  const admin = await prisma.admin.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, passwordHash: true },
  });

  if (!admin) {
    await hashPassword(parsed.data.password);
    return { message: "Неверный email или пароль." };
  }

  const passwordIsValid = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!passwordIsValid) return { message: "Неверный email или пароль." };

  await removeExpiredAdminSessions();
  await createAdminSession(admin.id);
  redirect("/admin");
}

export async function logoutAdminAction() {
  await destroyCurrentAdminSession();
  redirect("/admin/login");
}

class RegistrationClosedError extends Error {}
