"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { compositionSchema, toActionState, type ActionState } from "@/lib/admin-validation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteImageFromYandexDisk, uploadImageToYandexDisk, type YandexImageKind, YandexDiskError } from "@/lib/yandex-disk";

function parseComposition(formData: FormData, collectionId?: string) {
  let elements: unknown = [];

  try {
    elements = JSON.parse(String(formData.get("elements") || "[]"));
  } catch {
    return { success: false as const, state: { message: "Не удалось прочитать элементы формы." } };
  }

  const parsed = compositionSchema.safeParse({
    collectionId: collectionId ?? formData.get("collectionId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    previewImageUrl: formData.get("previewImageUrl"),
    drawingImageUrl: formData.get("drawingImageUrl"),
    elements,
  });

  if (!parsed.success) return { success: false as const, state: toActionState(parsed.error) };
  return {
    success: true as const,
    data: parsed.data,
    removePreviewImage: formData.get("removePreviewImage") === "true",
    removeDrawingImage: formData.get("removeDrawingImage") === "true",
  };
}

function databaseError(error: unknown): ActionState {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return { message: "Проверьте slug композиции, label элементов и обозначения точек крепления." };
    if (error.code === "P2003") return { message: "Выбранная коллекция больше не существует." };
  }

  console.error("Composition action failed", error);
  return { message: "Не удалось сохранить композицию. Попробуйте ещё раз." };
}

function revalidateCompositionPaths(collectionSlug: string, compositionSlug: string) {
  revalidatePath("/");
  revalidatePath(`/collections/${collectionSlug}`);
  revalidatePath(`/collections/${collectionSlug}/compositions/${compositionSlug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/compositions");
}

function toElementCreateInput(element: ReturnType<typeof compositionSchema.parse>["elements"][number]) {
  return {
    name: element.name,
    label: element.label,
    sortOrder: element.sortOrder,
    mountPoints: { create: element.mountPoints },
  };
}

async function resolveImageUrl(
  formData: FormData,
  fieldName: "previewImage" | "drawingImage",
  imageUrl: string | null,
  kind: YandexImageKind,
  shouldRemove: boolean,
) {
  if (shouldRemove) return null;

  const image = formData.get(fieldName);
  if (!(image instanceof File) || image.size === 0) return imageUrl;
  return uploadImageToYandexDisk(image, kind);
}

async function deleteReplacedImage(previousUrl: string | null, nextUrl: string | null) {
  if (previousUrl !== nextUrl) await deleteImageFromYandexDisk(previousUrl);
}

async function createComposition(formData: FormData, fixedCollectionId?: string): Promise<ActionState> {
  const parsed = parseComposition(formData, fixedCollectionId);
  if (!parsed.success) return parsed.state;

  const collection = await prisma.collection.findUnique({
    where: { id: parsed.data.collectionId },
    select: { id: true, slug: true },
  });
  if (!collection) return { message: "Выбранная коллекция не найдена." };

  try {
    const [previewImageUrl, drawingImageUrl] = await Promise.all([
      resolveImageUrl(formData, "previewImage", parsed.data.previewImageUrl, "compositionPreviews", parsed.removePreviewImage),
      resolveImageUrl(formData, "drawingImage", parsed.data.drawingImageUrl, "compositionDrawings", parsed.removeDrawingImage),
    ]);
    await prisma.composition.create({
      data: {
        collectionId: collection.id,
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        previewImageUrl,
        drawingImageUrl,
        elements: { create: parsed.data.elements.map(toElementCreateInput) },
      },
    });
  } catch (error) {
    if (error instanceof YandexDiskError) return { message: error.message };
    return databaseError(error);
  }

  revalidateCompositionPaths(collection.slug, parsed.data.slug);
  revalidatePath(`/admin/collections/${collection.id}`);
  redirect(`/admin/collections/${collection.id}`);
}

export async function createCompositionAction(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  return createComposition(formData);
}

export async function createCompositionInCollectionAction(collectionId: string, _previousState: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  return createComposition(formData, collectionId);
}

export async function updateCompositionAction(id: string, _previousState: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = parseComposition(formData);
  if (!parsed.success) return parsed.state;

  const existing = await prisma.composition.findUnique({
    where: { id },
    select: {
      slug: true,
      previewImageUrl: true,
      drawingImageUrl: true,
      collection: { select: { id: true, slug: true } },
    },
  });
  if (!existing) return { message: "Композиция не найдена." };

  const nextCollection = await prisma.collection.findUnique({
    where: { id: parsed.data.collectionId },
    select: { id: true, slug: true },
  });
  if (!nextCollection) return { message: "Выбранная коллекция не найдена." };

  try {
    const [previewImageUrl, drawingImageUrl] = await Promise.all([
      resolveImageUrl(formData, "previewImage", parsed.data.previewImageUrl, "compositionPreviews", parsed.removePreviewImage),
      resolveImageUrl(formData, "drawingImage", parsed.data.drawingImageUrl, "compositionDrawings", parsed.removeDrawingImage),
    ]);
    await prisma.$transaction(async (transaction) => {
      await transaction.composition.update({
        where: { id },
        data: {
          collectionId: parsed.data.collectionId,
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          previewImageUrl,
          drawingImageUrl,
        },
      });

      await transaction.compositionElement.deleteMany({ where: { compositionId: id } });
      for (const element of parsed.data.elements) {
        await transaction.compositionElement.create({ data: { compositionId: id, ...toElementCreateInput(element) } });
      }
    });
    await Promise.all([
      deleteReplacedImage(existing.previewImageUrl, previewImageUrl),
      deleteReplacedImage(existing.drawingImageUrl, drawingImageUrl),
    ]);
  } catch (error) {
    if (error instanceof YandexDiskError) return { message: error.message };
    return databaseError(error);
  }

  revalidateCompositionPaths(existing.collection.slug, existing.slug);
  revalidateCompositionPaths(nextCollection.slug, parsed.data.slug);
  revalidatePath(`/admin/collections/${existing.collection.id}`);
  revalidatePath(`/admin/collections/${nextCollection.id}`);
  redirect(`/admin/collections/${nextCollection.id}`);
}

export async function deleteCompositionAction(id: string) {
  await requireAdmin();

  const composition = await prisma.composition.findUnique({
    where: { id },
    select: {
      slug: true,
      previewImageUrl: true,
      drawingImageUrl: true,
      collection: { select: { id: true, slug: true } },
    },
  });
  if (!composition) redirect("/admin");

  try {
    await Promise.all([
      deleteImageFromYandexDisk(composition.previewImageUrl),
      deleteImageFromYandexDisk(composition.drawingImageUrl),
    ]);
  } catch (error) {
    console.error("Could not remove composition images from Yandex Disk", error);
    throw new Error("Не удалось удалить изображения с Яндекс Диска. Композиция не была удалена.");
  }

  await prisma.composition.delete({ where: { id } });
  revalidateCompositionPaths(composition.collection.slug, composition.slug);
  revalidatePath(`/admin/collections/${composition.collection.id}`);
  redirect(`/admin/collections/${composition.collection.id}`);
}
