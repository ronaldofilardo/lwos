import { mascaraCnpj } from "@shared/validation";
import {
  companyJurisdictionLabels, companyJurisdictionValues,
  societaryTypeLabels, societaryTypeValues,
  taxRegimeLabels, taxRegimeValues, ufValues, type HoldingFormState,
} from "./holdingDetails";
import { Field, ReadonlyField } from "./common/CompanyFormField";

type UpdateField = (key: keyof HoldingFormState, value: string) => void;
const selectClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

function SelectRow({ label, value, options, onChange }: {
  label: string; value: string; options: Array<[string, string]>; onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-lucathi-gray">{label}</span>
      <select value={value} onChange={event => onChange(event.target.value)} className={selectClass} aria-label={label}>
        <option value="">Selecione</option>
        {options.map(([optValue, optLabel]) => <option key={optValue} value={optValue}>{optLabel}</option>)}
      </select>
    </label>
  );
}

export function CompanyBasicInfoForm({ international, legalName, taxNumber, form, update }: {
  international: boolean; legalName: string | null; taxNumber: string | null;
  form: HoldingFormState; update: UpdateField;
}) {
  return (
    <>
      <ReadonlyField label="Denominação" value={legalName ?? ""} />
      {international ? (
        <>
          <Field label="Company Number" value={form.companyNumber} onChange={value => update("companyNumber", value)} placeholder="Company number" />
          <SelectRow label="Jurisdição" value={form.jurisdiction} options={companyJurisdictionValues.map(val => [val, companyJurisdictionLabels[val]])} onChange={val => update("jurisdiction", val)} />
          <Field label="Agente residente" value={form.residentAgent} onChange={value => update("residentAgent", value)} />
        </>
      ) : (
        <>
          <ReadonlyField label="CNPJ" value={taxNumber ? mascaraCnpj(taxNumber) : ""} />
          <Field label="NIRE" value={form.nire} onChange={value => update("nire", value)} />
          <SelectRow label="UF" value={form.uf} options={ufValues.map(val => [val, val])} onChange={val => update("uf", val)} />
          <SelectRow label="Tipo societário" value={form.societaryType} options={societaryTypeValues.map(val => [val, societaryTypeLabels[val]])} onChange={val => update("societaryType", val)} />
          <SelectRow label="Regime tributário" value={form.taxRegime} options={taxRegimeValues.map(val => [val, taxRegimeLabels[val]])} onChange={val => update("taxRegime", val)} />
        </>
      )}
      <Field label={international ? "Sede" : "Sede (endereço consolidado)"} value={form.sede} onChange={value => update("sede", value)} placeholder="Endereço da sede da sociedade" />
      {!international ? <Field label="Objeto social" value={form.corporatePurpose} onChange={value => update("corporatePurpose", value)} multiline /> : null}
    </>
  );
}
