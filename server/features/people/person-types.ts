import { z } from "zod";
import { civilStatusSchema, maritalRegimeSchema } from "../families/family-types";
import { isCpfValido, normalizarCpf, normalizarTelefone, ufSchema } from "../../../shared/validation";
import { collectPersonIssues, isMarriedStatus, type PersonRuleData } from "./person-validation";

export { collectPersonIssues, isMarriedStatus, type PersonRuleData };

export const vinculoSchema = z.enum(["TITULAR", "CONJUGE", "FILHO", "NETO", "BISNETO"]);
export type Vinculo = z.infer<typeof vinculoSchema>;
export type CivilStatus = z.infer<typeof civilStatusSchema>;
export type MaritalRegime = z.infer<typeof maritalRegimeSchema>;
export type Uf = z.infer<typeof ufSchema>;

const personBaseSchema = z.object({
  familyId: z.string().min(1),
  fullName: z.string().trim().min(3).max(160),
  email: z.string().email("E-mail inválido.").optional().or(z.literal("")),
  taxId: z.string().transform(value => normalizarCpf(value)).refine(value => isCpfValido(value), "CPF inválido."),
  birthDate: z.string().min(1, "Informe a data de nascimento."),
  phone: z.string().optional().or(z.literal("")).transform(value => (value ? normalizarTelefone(value) : "")),
  vinculo: vinculoSchema,
  parentPersonId: z.string().min(1).optional(),
  spouseName: z.string().max(160).optional(),
  spouseCpf: z.string().max(20).optional().or(z.literal(""))
    .transform(value => (value ? normalizarCpf(value) : ""))
    .refine(value => !value || isCpfValido(value), "CPF do cônjuge inválido."),
  civilStatus: civilStatusSchema.optional(),
  maritalRegime: maritalRegimeSchema.optional(),
  exSpouseNote: z.string().max(1000).optional(),
  isPrimaryContact: z.boolean().optional(),
  isDependent: z.boolean().optional(),
  addressSameAsPrimary: z.boolean().optional(),
  cep: z.string().max(8).optional().or(z.literal("")),
  street: z.string().max(160).optional().or(z.literal("")),
  number: z.string().max(20).optional().or(z.literal("")),
  complement: z.string().max(80).optional().or(z.literal("")),
  district: z.string().max(80).optional().or(z.literal("")),
  city: z.string().max(120).optional().or(z.literal("")),
  uf: ufSchema.optional(),
});

export const personInputSchema = personBaseSchema.superRefine((fields, ctx) => {
  for (const issue of collectPersonIssues(fields)) {
    ctx.addIssue({ code: "custom", path: issue.path, message: issue.message });
  }
});

export const personUpdateSchema = personBaseSchema
  .omit({ vinculo: true, parentPersonId: true, isPrimaryContact: true })
  .extend({ personId: z.string().min(1) });

export const setPrimaryContactSchema = z.object({ familyId: z.string().min(1), personId: z.string().min(1) });
export const removePersonSchema = z.object({ familyId: z.string().min(1), personId: z.string().min(1) });

export const personAttachmentSchema = z.object({
  category: z.string().min(2).max(80), fileName: z.string().min(1).max(255),
  mimeType: z.string().min(1).max(120), base64Data: z.string().min(8).max(8_000_000),
});

export const attachDocumentsSchema = z.object({
  familyId: z.string().min(1), personId: z.string().min(1),
  attachments: z.array(personAttachmentSchema).min(1).max(8),
});
