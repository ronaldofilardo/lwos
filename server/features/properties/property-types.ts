import { z } from "zod";
import { isoDateSchema, ufSchema } from "../../../shared/validation";
import { encumbranceTypeValues, propertyKindValues, propertyUtilityValues } from "../../../drizzle/schema";

export {
  isEncumbranceRed, propertyOwnerDeleteSchema, propertyOwnerInputSchema,
  propertyOwnerUpdateSchema, removePropertySchema,
} from "./property-owner-schemas";

export const propertyKindSchema = z.enum(propertyKindValues);
export const propertyUtilitySchema = z.enum(propertyUtilityValues);
export const encumbranceTypeSchema = z.enum(encumbranceTypeValues);

export type PropertyKind = z.infer<typeof propertyKindSchema>;
export type PropertyUtility = z.infer<typeof propertyUtilitySchema>;
export type EncumbranceType = z.infer<typeof encumbranceTypeSchema>;

const moneySchema = z.number().nonnegative();

const propertyBaseSchema = z.object({
  familyId: z.string().min(1, "Projeto obrigatório."),
  description: z.string().min(3, "Informe a descrição (mínimo 3 caracteres).").max(240),
  kind: propertyKindSchema.optional(),
  uf: ufSchema.optional(),
  cep: z.string().max(8).optional().or(z.literal("")),
  hasRegistration: z.boolean().default(true),
  registrationNumber: z.string().max(120).optional(),
  alternativeDocType: z.enum(["ESCRITURA_PUBLICA", "CONTRATO_COMPRA_VENDA"]).optional(),
  noRegistrationReason: z.string().max(1000).optional(),
  registryOfficeNumber: z.number().int().min(1).max(55).optional(),
  registryUf: ufSchema.optional(),
  registryCity: z.string().max(120).optional(),
  propertyCity: z.string().min(2, "Informe a cidade do imóvel.").max(120),
  inscricaoImobiliaria: z.string().max(120).optional(),
  ccir: z.string().max(40).optional(),
  nirf: z.string().max(40).optional(),
  notes: z.string().max(4000).optional(),
  acquisitionDate: isoDateSchema("Data de aquisição inválida (use AAAA-MM-DD).").optional(),
  declaredValue: moneySchema.optional(), marketValue: moneySchema.optional(),
  venalValue: moneySchema.optional(), irGcapValue: moneySchema.optional(),
  emolumentsValue: moneySchema.optional(),
  itbiRate: z.number().min(0, "Alíquota de ITBI não pode ser negativa.").max(100, "Alíquota de ITBI deve estar entre 0 e 100.").optional(),
  hasLaudemio: z.boolean().default(false),
  laudemioRate: z.number().min(0, "Alíquota de laudemio não pode ser negativa.").max(100, "Alíquota de laudemio deve estar entre 0 e 100.").optional(),
  utility: propertyUtilitySchema.default("PENDENTE"),
  rentValue: moneySchema.optional(),
  encumbranceType: encumbranceTypeSchema.default("PENDENTE"),
  encumbranceNote: z.string().max(1000).optional(),
});

function withPropertyRules<T extends z.ZodObject<z.ZodRawShape>>(schema: T) {
  return schema
    .refine(
      input => input.hasRegistration || Boolean(input.alternativeDocType && input.noRegistrationReason && String(input.noRegistrationReason).trim().length >= 3),
      { message: "Imóveis sem matrícula exigem documento alternativo (Escritura Pública ou Contrato de Compra e Venda) e justificativa.", path: ["alternativeDocType"] }
    )
    .refine(
      input => input.kind !== "RURAL" || Boolean(String(input.ccir ?? "").trim() && String(input.nirf ?? "").trim()),
      { message: "Imóvel rural exige CCIR e NIRF.", path: ["ccir"] }
    )
    .refine(
      input => !input.hasLaudemio || (input.laudemioRate !== undefined && Number(input.laudemioRate) > 0),
      { message: "Laudêmio confirmado exige alíquota maior que zero.", path: ["laudemioRate"] }
    )
    .refine(
      input => input.utility !== "LOCACAO_ARRENDAMENTO" || (input.rentValue !== undefined && Number(input.rentValue) > 0),
      { message: "Locação/Arrendamento exige valor de locação maior que zero.", path: ["rentValue"] }
    );
}

export const propertyInputSchema = withPropertyRules(propertyBaseSchema);
export const propertyUpdateSchema = withPropertyRules(propertyBaseSchema.omit({ familyId: true }).extend({ propertyId: z.string().min(1) }));
