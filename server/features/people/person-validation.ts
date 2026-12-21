import { isCpfValido, isNascimentoValido, isTelefoneValido, idadeEmAnosCompletos } from "../../../shared/validation";

const marriedStatuses = new Set(["CASADO", "UNIAO_ESTAVEL"]);

export type PersonRuleData = {
  vinculo: string; email?: string | null; phone?: string | null; taxId?: string | null;
  birthDate?: string | null; civilStatus?: string | null; maritalRegime?: string | null;
  spouseName?: string | null; spouseCpf?: string | null; addressSameAsPrimary?: boolean | null;
  city?: string | null; uf?: string | null; parentPersonId?: string | null; isDependent?: boolean;
};

type Issue = { path: (string | number)[]; message: string };

function collectTitularIssues(person: PersonRuleData): Issue[] {
  if (person.vinculo !== "TITULAR") return [];
  const issues: Issue[] = [];
  if (!person.email?.trim()) issues.push({ path: ["email"], message: "E-mail obrigatório para o titular." });
  if (!person.phone || !isTelefoneValido(person.phone)) issues.push({ path: ["phone"], message: "Telefone obrigatório para o titular (DDD + número)." });
  if (person.isDependent) issues.push({ path: ["isDependent"], message: "O titular não pode ser marcado como dependente." });
  return issues;
}

function collectIdentityAndAddressIssues(person: PersonRuleData): Issue[] {
  const issues: Issue[] = [];
  const needsParent = person.vinculo === "NETO" || person.vinculo === "BISNETO";
  if (needsParent && !person.parentPersonId) {
    issues.push({
      path: ["parentPersonId"],
      message: person.vinculo === "NETO" ? "Neto(a) precisa de um filho(a) como pai/mãe." : "Bisneto(a) precisa de um neto(a) como pai/mãe.",
    });
  }
  if (!person.taxId || !isCpfValido(person.taxId)) issues.push({ path: ["taxId"], message: "CPF inválido." });
  if (!person.birthDate || !isNascimentoValido(person.birthDate)) issues.push({ path: ["birthDate"], message: "Data de nascimento inválida." });
  if (person.phone && !isTelefoneValido(person.phone)) issues.push({ path: ["phone"], message: "Telefone inválido. Use DDD + número." });
  if (!person.addressSameAsPrimary && (!person.city?.trim() || !person.uf)) {
    issues.push({ path: ["city"], message: "Informe a cidade e a UF do endereço." });
  }
  return [...issues, ...collectTitularIssues(person)];
}

function collectMinorCivilIssues(person: PersonRuleData): Issue[] {
  const issues: Issue[] = [];
  if (person.civilStatus && person.civilStatus !== "SOLTEIRO") issues.push({ path: ["civilStatus"], message: "Menores de 18 anos são sempre solteiros." });
  if (person.maritalRegime && person.maritalRegime !== "NA") issues.push({ path: ["maritalRegime"], message: "Menores de 18 anos não têm regime de bens." });
  if (person.spouseName?.trim()) issues.push({ path: ["spouseName"], message: "Menores de 18 anos não têm cônjuge." });
  return issues;
}

function collectCivilIssues(person: PersonRuleData): Issue[] {
  const birthDate = person.birthDate ?? "";
  const isMinor = isNascimentoValido(birthDate) && idadeEmAnosCompletos(birthDate) < 18;
  if (isMinor) return collectMinorCivilIssues(person);
  if (person.vinculo === "CONJUGE") return [];
  if (!person.civilStatus) return [{ path: ["civilStatus"], message: "Informe o estado civil." }];
  if (!marriedStatuses.has(person.civilStatus)) return [];
  const issues: Issue[] = [];
  if (!person.maritalRegime) issues.push({ path: ["maritalRegime"], message: "Informe o regime de bens." });
  if (!person.spouseName?.trim()) issues.push({ path: ["spouseName"], message: "Informe o nome do cônjuge." });
  return issues;
}

export function collectPersonIssues(person: PersonRuleData): Issue[] {
  return [...collectIdentityAndAddressIssues(person), ...collectCivilIssues(person)];
}

export function isMarriedStatus(status: string | null | undefined): boolean {
  return Boolean(status && marriedStatuses.has(status));
}
