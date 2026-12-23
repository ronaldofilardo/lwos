import { z } from "zod";

export const BCRYPT_ROUNDS = 12;
export const MIN_PASSWORD_LENGTH = 10;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const emailSchema = z
  .string()
  .trim()
  .email("E-mail inválido.")
  .max(320, "E-mail muito longo.");

export const passwordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
  .max(128, "Senha muito longa.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Senha obrigatória.").max(128, "Senha muito longa."),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório.").max(160, "Nome muito longo."),
  email: emailSchema,
  password: passwordSchema,
});
