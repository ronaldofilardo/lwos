import { z } from "zod";

export const propertyOwnerInputSchema = z
  .object({
    propertyId: z.string().min(1),
    personId: z.string().min(1).optional(),
    companyId: z.string().min(1).optional(),
    ownershipPercentage: z.number().positive("Percentual deve ser maior que zero.").max(100, "Percentual deve estar entre 0 e 100."),
    rightType: z.enum(["PROPRIEDADE", "USUFRUTO", "NUA_PROPRIEDADE"]),
  })
  .refine(input => Boolean(input.personId) !== Boolean(input.companyId), {
    message: "A titularidade exige exatamente um dono: pessoa ou sociedade.",
    path: ["personId"],
  });

export const propertyOwnerUpdateSchema = z
  .object({
    propertyId: z.string().min(1),
    ownerId: z.string().min(1),
    personId: z.string().min(1).optional(),
    companyId: z.string().min(1).optional(),
    ownershipPercentage: z.number().positive().max(100).optional(),
    rightType: z.enum(["PROPRIEDADE", "USUFRUTO", "NUA_PROPRIEDADE"]).optional(),
  })
  .refine(
    input => (input.personId === undefined && input.companyId === undefined) || Boolean(input.personId) !== Boolean(input.companyId),
    { message: "A titularidade exige exatamente um dono: pessoa ou sociedade.", path: ["personId"] }
  );

export const propertyOwnerDeleteSchema = z.object({ propertyId: z.string().min(1), ownerId: z.string().min(1) });
export const removePropertySchema = z.object({ familyId: z.string().min(1), propertyId: z.string().min(1) });

export function isEncumbranceRed(value: string | null | undefined): boolean {
  return Boolean(value) && value !== "PENDENTE" && value !== "NA" && value !== "NAO_HA";
}
