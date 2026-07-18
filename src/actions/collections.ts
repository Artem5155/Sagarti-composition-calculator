"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { collectionSchema, toActionState, type ActionState } from "@/lib/admin-validation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteImageFromYandexDisk, uploadImageToYandexDisk, YandexDiskError } from "@/lib/yandex-disk";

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

async function resolveImageUrl(formData: FormData, imageUrl: string | null) {
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) return imageUrl;
  return uploadImageToYandexDisk(image, "collections");
}

export async function createCollectionAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = parseCollection(formData);
  if (!parsed.success) return toActionState(parsed.error);

  let collection: { id: string; slug: string };
  try {
    const imageUrl = await resolveImageUrl(formData, parsed.data.imageUrl);
    collection = await prisma.collection.create({ data: { ...parsed.data, imageUrl } });
  } catch (error) {
    if (error instanceof YandexDiskError) return { message: error.message };
    return databaseError(error);
  }

  revalidateCollectionPaths(collection.slug);
  redirect(`/admin/collections/${collection.id}`);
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
    const imageUrl = await resolveImageUrl(formData, parsed.data.imageUrl);
    await prisma.collection.update({ where: { id }, data: { ...parsed.data, imageUrl } });
  } catch (error) {
    if (error instanceof YandexDiskError) return { message: error.message };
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
      imageUrl: true,
      compositions: { select: { slug: true, previewImageUrl: true, drawingImageUrl: true } },
    },
  });
  if (!collection) redirect("/admin");

  try {
    await deleteImageFromYandexDisk(collection.imageUrl);
    for (const composition of collection.compositions) {
      await deleteImageFromYandexDisk(composition.previewImageUrl);
      await deleteImageFromYandexDisk(composition.drawingImageUrl);
    }
  } catch (error) {
    console.error("Could not remove collection images from Yandex Disk", error);
    throw new Error("Не удалось удалить изображения с Яндекс Диска. Коллекция не была удалена.");
  }

  await prisma.collection.delete({ where: { id } });

  revalidateCollectionPaths(collection.slug);
  for (const composition of collection.compositions) {
    revalidatePath(`/collections/${collection.slug}/compositions/${composition.slug}`);
  }
  revalidatePath(`/admin/collections/${id}`);
  revalidatePath("/admin/compositions");
  redirect("/admin");
}
