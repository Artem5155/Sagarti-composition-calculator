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
  .refine((value) => value === "" || /^https?:\/\/\S+$/i.test(value), {
    message: "Укажите полный адрес, начинающийся с http:// или https://.",
  })
  .transform((value) => value || null);

export const collectionSchema = z.object({
  name: z.string().trim().min(1, "Укажите название.").max(160, "Название слишком длинное."),
  slug: slugSchema,
  description: optionalTextSchema,
  imageUrl: optionalImageUrlSchema,
});

export const compositionElementSchema = z.object({
  label: z.string().trim().min(1, "Укажите label.").max(80, "Label слишком длинный."),
  offsetFromProjectHeightMm: z.coerce
    .number({ message: "Offset должен быть числом." })
    .int("Offset должен быть целым числом.")
    .min(0, "Offset не может быть отрицательным."),
  sortOrder: z.coerce
    .number({ message: "Порядок должен быть числом." })
    .int("Порядок должен быть целым числом.")
    .min(0, "Порядок не может быть отрицательным."),
});

export const compositionSchema = z
  .object({
    collectionId: z.string().trim().min(1, "Выберите коллекцию."),
    name: z.string().trim().min(1, "Укажите название.").max(160, "Название слишком длинное."),
    slug: slugSchema,
    description: optionalTextSchema,
    imageUrl: optionalImageUrlSchema,
    elements: z.array(compositionElementSchema).max(200, "Слишком много элементов."),
  })
  .superRefine((value, context) => {
    const labels = new Set<string>();

    value.elements.forEach((element, index) => {
      const normalizedLabel = element.label.toLocaleLowerCase("ru-RU");
      if (labels.has(normalizedLabel)) {
        context.addIssue({
          code: "custom",
          path: ["elements", index, "label"],
          message: `Label «${element.label}» повторяется.`,
        });
      }
      labels.add(normalizedLabel);
    });
  });

export function toActionState(error: z.ZodError): ActionState {
  const flattened = z.flattenError(error);
  return {
    message: "Проверьте заполнение формы.",
    fieldErrors: flattened.fieldErrors,
  };
}
