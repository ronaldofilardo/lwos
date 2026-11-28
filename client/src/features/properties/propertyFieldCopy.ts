/**
 * Textos dos formulários de imóvel e de titularidade.
 * `label` é o nome do campo (sempre visível); `placeholder` é só um EXEMPLO
 * de preenchimento ("Ex.: …", "dd/mm/aaaa") ou "Selecione" nos selects.
 */
export const SELECT_PLACEHOLDER = "Selecione";

export type FieldCopy = { label: string; placeholder: string };

export const propertyFieldCopy = {
  description: {
    label: "Descrição do imóvel",
    placeholder: "",
  },
  cep: { label: "CEP", placeholder: "" },
  uf: { label: "Estado", placeholder: SELECT_PLACEHOLDER },
  city: { label: "Cidade", placeholder: "" },
  street: { label: "Logradouro", placeholder: "" },
  neighborhood: { label: "Bairro", placeholder: "" },
  streetNumber: { label: "Número", placeholder: "" },
  kind: {
    label: "Imóvel urbano ou rural",
    placeholder: SELECT_PLACEHOLDER,
  },
  inscricaoImobiliaria: {
    label: "Inscrição imobiliária",
    placeholder: "",
  },
  ccir: { label: "CCIR", placeholder: "" },
  nirf: { label: "NIRF", placeholder: "" },
  alternativeDocType: {
    label: "Documento alternativo",
    placeholder: SELECT_PLACEHOLDER,
  },
  noRegistrationReason: {
    label: "Observação",
    placeholder: "",
  },
  registrationNumber: {
    label: "Número da matrícula",
    placeholder: "",
  },
  registryUf: { label: "UF do Cartório", placeholder: SELECT_PLACEHOLDER },
  registryCity: { label: "Cidade do Cartório", placeholder: "" },
  registryOfficeNumber: {
    label: "Número do cartório",
    placeholder: SELECT_PLACEHOLDER,
  },
  acquisitionDate: { label: "Data da aquisição", placeholder: "dd/mm/aaaa" },
  declaredValue: {
    label: "Valor do IRPF/Balanço",
    placeholder: "R$ 0,00",
  },
  marketValue: { label: "Valor de mercado", placeholder: "R$ 0,00" },
  venalValue: { label: "Valor venal", placeholder: "R$ 0,00" },
  irGcapValue: { label: "IR sobre GCAP", placeholder: "R$ 0,00" },
  emolumentsValue: { label: "Emolumentos", placeholder: "R$ 0,00" },
  itbiRate: { label: "Alíquota ITBI", placeholder: "0,00%" },
  laudemioRate: { label: "Alíquota Laudêmio", placeholder: "0,00%" },
  utility: { label: "Utilidade", placeholder: SELECT_PLACEHOLDER },
  rentValue: {
    label: "Valor aluguel/arrendamento",
    placeholder: "R$ 0,00",
  },
  encumbranceType: {
    label: "Gravames/Restrições",
    placeholder: SELECT_PLACEHOLDER,
  },
  encumbranceNote: {
    label: "Observação do gravame",
    placeholder: "Ex.: Hipoteca em favor do Banco X",
  },
  notes: {
    label: "Observação",
    placeholder: "Ex.: Informações adicionais",
  },
} as const satisfies Record<string, FieldCopy>;

export const propertyOwnerFieldCopy = {
  ownerKind: { label: "Tipo de titular", placeholder: SELECT_PLACEHOLDER },
  person: { label: "Membro da família", placeholder: SELECT_PLACEHOLDER },
  company: { label: "Sociedade", placeholder: SELECT_PLACEHOLDER },
  percentage: { label: "Percentual (%)", placeholder: "Ex.: 50" },
  rightType: { label: "Direito", placeholder: SELECT_PLACEHOLDER },
} as const satisfies Record<string, FieldCopy>;

/** Placeholder válido = exemplo ("Ex.: …"), formato de data ou "Selecione…". */
export function isExamplePlaceholder(placeholder: string): boolean {
  return (
    placeholder.startsWith("Ex.:") ||
    placeholder.startsWith(SELECT_PLACEHOLDER) ||
    placeholder === "dd/mm/aaaa"
  );
}
