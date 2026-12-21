export type PropertyFormValues = {
  id?: string;
  description: string;
  kind: "URBANO" | "RURAL" | "";
  cep: string;
  uf: string;
  street: string;
  neighborhood: string;
  streetNumber: string;
  hasRegistration: boolean;
  registrationNumber: string;
  alternativeDocType: "ESCRITURA_PUBLICA" | "CONTRATO_COMPRA_VENDA";
  noRegistrationReason: string;
  registryOfficeNumber: string;
  registryUf: string;
  registryCity: string;
  propertyCity: string;
  inscricaoImobiliaria: string;
  ccir: string;
  nirf: string;
  notes: string;
  acquisitionDate: string;
  declaredValue: string;
  marketValue: string;
  venalValue: string;
  irGcapValue: string;
  emolumentsValue: string;
  itbiRate: string;
  hasLaudemio: boolean;
  laudemioRate: string;
  utility: string;
  rentValue: string;
  encumbranceType: string;
  encumbranceNote: string;
};

export const emptyPropertyValues: PropertyFormValues = {
  description: "",
  kind: "",
  cep: "",
  uf: "",
  street: "",
  neighborhood: "",
  streetNumber: "",
  hasRegistration: true,
  registrationNumber: "",
  alternativeDocType: "ESCRITURA_PUBLICA",
  noRegistrationReason: "",
  registryOfficeNumber: "",
  registryUf: "",
  registryCity: "",
  propertyCity: "",
  inscricaoImobiliaria: "",
  ccir: "",
  nirf: "",
  notes: "",
  acquisitionDate: "",
  declaredValue: "",
  marketValue: "",
  venalValue: "",
  irGcapValue: "",
  emolumentsValue: "",
  itbiRate: "",
  hasLaudemio: false,
  laudemioRate: "",
  utility: "PENDENTE",
  rentValue: "",
  encumbranceType: "PENDENTE",
  encumbranceNote: "",
};
