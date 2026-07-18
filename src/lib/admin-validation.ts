import { z } from "zod";

export type ActionState = {
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialActionState: ActionState = {};

const slugSchema = z
  .string()
  .trim()
  .min(1, "Укажите slug.")
  .max(120, "Slug слишком длинный.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Используйте строчные латинские буквы, цифры и дефисы.");

const optionalTextSchema = z
  .string()
  .trim()
  .max(2000, "Текст слишком длинный.")
  .transform((value) => value || null);

const optionalImageUrlSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || /^https?:\/\/\S+$/i.test(value) || value.startsWith("/api/images/yandex?path="), {
    message: "Укажите корректный адрес изображения.",
  })
  .transform((value) => value || null);

const sortOrderSchema = z.coerce
  .number({ message: "Порядок должен быть числом." })
  .int("Порядок должен быть целым числом.")
  .min(0, "Порядок не может быть отрицательным.");

export const collectionSchema = z.object({
  name: z.string().trim().min(1, "Укажите название.").max(160, "Название слишком длинное."),
  slug: slugSchema,
  description: optionalTextSchema,
  imageUrl: optionalImageUrlSchema,
});

export const elementMountPointSchema = z.object({
  label: z.string().trim().min(1, "Укажите обозначение точки.").max(80, "Обозначение точки слишком длинное."),
  offsetFromProjectHeightMm: z.coerce
    .number({ message: "Смещение должно быть числом." })
    .int("Смещение должно быть целым числом.")
    .min(0, "Смещение не может быть отрицательным."),
  sortOrder: sortOrderSchema,
});

export const compositionElementSchema = z.object({
  name: z.string().trim().min(1, "Укажите название элемента.").max(160, "Название элемента слишком длинное."),
  label: z.string().trim().min(1, "Укажите label элемента.").max(80, "Label элемента слишком длинный."),
  sortOrder: sortOrderSchema,
  mountPoints: z
    .array(elementMountPointSchema)
    .max(100, "Слишком много точек крепления у одного элемента."),
});

export const compositionSchema = z
  .object({
    collectionId: z.string().trim().min(1, "Выберите коллекцию."),
    name: z.string().trim().min(1, "Укажите название.").max(160, "Название слишком длинное."),
    slug: slugSchema,
    description: optionalTextSchema,
    previewImageUrl: optionalImageUrlSchema,
    drawingImageUrl: optionalImageUrlSchema,
    elements: z.array(compositionElementSchema).max(200, "Слишком много элементов."),
  })
  .superRefine((value, context) => {
    const elementLabels = new Set<string>();

    value.elements.forEach((element, elementIndex) => {
      const normalizedElementLabel = element.label.toLocaleLowerCase("ru-RU");
      if (elementLabels.has(normalizedElementLabel)) {
        context.addIssue({
          code: "custom",
          path: ["elements", elementIndex, "label"],
          message: `Label элемента «${element.label}» повторяется.`,
        });
      }
      elementLabels.add(normalizedElementLabel);

      const mountPointLabels = new Set<string>();
      element.mountPoints.forEach((mountPoint, mountPointIndex) => {
        const normalizedMountPointLabel = mountPoint.label.toLocaleLowerCase("ru-RU");
        if (mountPointLabels.has(normalizedMountPointLabel)) {
          context.addIssue({
            code: "custom",
            path: ["elements", elementIndex, "mountPoints", mountPointIndex, "label"],
            message: `Точка крепления «${mountPoint.label}» повторяется внутри элемента.`,
          });
        }
        mountPointLabels.add(normalizedMountPointLabel);
      });
    });
  });

export function toActionState(error: z.ZodError): ActionState {
  const flattened = z.flattenError(error);
  return {
    message: "Проверьте заполнение формы.",
    fieldErrors: flattened.fieldErrors,
  };
}
