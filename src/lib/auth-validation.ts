import { z } from "zod";

export type AuthActionState = {
  message?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
};

export const initialAuthActionState: AuthActionState = {};

const emailSchema = z
  .string()
  .trim()
  .min(1, "Укажите email.")
  .email("Укажите корректный email.")
  .max(254, "Email слишком длинный.")
  .transform((email) => email.toLocaleLowerCase("en-US"));

const passwordSchema = z
  .string()
  .min(12, "Пароль должен содержать не менее 12 символов.")
  .max(128, "Пароль должен содержать не более 128 символов.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Укажите пароль.").max(128, "Пароль слишком длинный."),
});

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Повторите пароль."),
  })
  .superRefine((value, context) => {
    if (value.password !== value.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Пароли не совпадают.",
      });
    }
  });

export function authErrorState(error: z.ZodError): AuthActionState {
  const flattened = z.flattenError(error);
  return {
    message: "Проверьте заполнение формы.",
    fieldErrors: flattened.fieldErrors,
  };
}
