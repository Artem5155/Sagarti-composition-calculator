"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { collectionSchema, toActionState, type ActionState } from "@/lib/admin-validation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function parseCollection(formData: FormData) {
  return collectionSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
  });
}

function databaseError(error: unknown): ActionState {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return { message: "Коллекция с таким slug уже существует." };
  }

  console.error("Collection action failed", error);
  return { message: "Не удалось сохранить коллекцию. Попробуйте ещё раз." };
}

export async function createCollectionAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = parseCollection(formData);
  if (!parsed.success) return toActionState(parsed.error);

  try {
    await prisma.collection.create({ data: parsed.data });
  } catch (error) {
    return databaseError(error);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/collections");
  redirect("/admin/collections");
}

export async function updateCollectionAction(
  id: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = parseCollection(formData);
  if (!parsed.success) return toActionState(parsed.error);

  const existing = await prisma.collection.findUnique({
    where: { id },
    select: { slug: true },
  });
  if (!existing) return { message: "Коллекция не найдена." };

  try {
    await prisma.collection.update({ where: { id }, data: parsed.data });
  } catch (error) {
    return databaseError(error);
  }

  revalidatePath("/");
  revalidatePath(`/collections/${existing.slug}`);
  revalidatePath(`/collections/${parsed.data.slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/collections");
  revalidatePath("/admin/compositions");
  redirect("/admin/collections");
}
