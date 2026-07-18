import { z } from "zod";

export const suspensionPdfRequestSchema = z.object({
  compositionId: z.string().trim().min(1, "Не указана композиция."),
  reportFormat: z.enum(["a4", "mobile"], { message: "Выберите формат отчёта." }),
  projectHeightMm: z
    .number({ message: "Проектная высота должна быть числом." })
    .int("Проектная высота должна быть целым числом.")
    .positive("Проектная высота должна быть больше нуля.")
    .max(10_000_000, "Проектная высота слишком большая."),
});
