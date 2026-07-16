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

function revalidateCollectionPaths(slug: string) {
  revalidatePath("/");
  revalidatePath(`/collections/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/collections");
}

export async function createCollectionAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = parseCollection(formData);
  if (!parsed.success) return toActionState(parsed.error);

  try {
    const collection = await prisma.collection.create({ data: parsed.data });
    revalidateCollectionPaths(collection.slug);
    redirect(`/admin/collections/${collection.id}`);
  } catch (error) {
    return databaseError(error);
  }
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

  revalidateCollectionPaths(existing.slug);
  revalidateCollectionPaths(parsed.data.slug);
  revalidatePath(`/admin/collections/${id}`);
  redirect(`/admin/collections/${id}`);
}

export async function deleteCollectionAction(id: string) {
  await requireAdmin();

  const collection = await prisma.collection.findUnique({
    where: { id },
    select: {
      slug: true,
      compositions: { select: { slug: true } },
    },
  });
  if (!collection) redirect("/admin");

  await prisma.collection.delete({ where: { id } });

  revalidateCollectionPaths(collection.slug);
  for (const composition of collection.compositions) {
    revalidatePath(`/collections/${collection.slug}/compositions/${composition.slug}`);
  }
  revalidatePath(`/admin/collections/${id}`);
  revalidatePath("/admin/compositions");
  redirect("/admin");
}
