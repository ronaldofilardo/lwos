import { z } from "zod";
import { isCpfValido, normalizarCpf } from "../../../shared/validation";

const optionalCpf = z
  .string()
  .nullish()
  .transform(raw => (raw === undefined ? undefined : raw ? normalizarCpf(raw) : null))
  .refine(raw => raw === undefined || raw === null || isCpfValido(raw), "CPF inválido.")
  .optional();

export const stakeholderInputSchema = z
  .object({
    companyId: z.string().min(1),
    // Sócio membro da família (people) OU não-membro informado em externalName.
    personId: z.string().min(1).optional(),
    externalName: z.string().min(2).max(160).optional(),
    externalCpf: optionalCpf,
    percentage: z.number().min(0).max(100),
  })
  .refine(input => Boolean(input.personId || input.externalName?.trim()), {
    message: "Informe um membro da família ou o nome do não-membro.",
    path: ["personId"],
  });

export const stakeholderUpdateSchema = z
  .object({
    companyId: z.string().min(1),
    stakeholderId: z.string().min(1),
    personId: z.string().min(1).optional(),
    externalName: z.string().min(2).max(160).optional(),
    externalCpf: optionalCpf,
    percentage: z.number().min(0).max(100).optional(),
  })
  .refine(
    input =>
      input.percentage !== undefined ||
      input.personId !== undefined ||
      input.externalName !== undefined ||
      input.externalCpf !== undefined,
    { message: "Nada para atualizar.", path: ["percentage"] }
  );

export const stakeholderDeleteSchema = z.object({
  companyId: z.string().min(1),
  stakeholderId: z.string().min(1),
});

