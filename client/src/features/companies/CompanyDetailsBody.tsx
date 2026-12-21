import type { ComponentProps } from "react";
import type { AddressLookupResult } from "@/shared/hooks/useCepLookup";
import { computePerShare, type HoldingFormState, type holdingTotalsFromForm } from "./holdingDetails";
import { CompanyBasicInfoForm } from "./CompanyBasicInfoForm";
import { CompanyAddressFields } from "./CompanyAddressFields";
import { CompanyCapitalFields } from "./CompanyCapitalFields";
import { CompanyShareholdersTable } from "./CompanyShareholdersTable";
import { CompanyBalanceSection } from "./CompanyBalanceSection";
import { CompanyPerShareBox } from "./CompanyPerShareBox";
import { CompanyCertidaoList } from "./CompanyCertidaoList";
import { Field, Section } from "./common/CompanyFormField";

type HoldingTotals = ReturnType<typeof holdingTotalsFromForm>;

interface CompanyDetailsBodyProps {
  international: boolean;
  currency: string;
  legalName: string | null;
  taxNumber: string | null;
  form: HoldingFormState;
  totals: HoldingTotals;
  propertyValue: number;
  people: ComponentProps<typeof CompanyCapitalFields>["people"];
  stakeholders: ComponentProps<typeof CompanyShareholdersTable>["stakeholders"];
  certidoes: ComponentProps<typeof CompanyCertidaoList>["certidoes"];
  update: (key: keyof HoldingFormState, value: string) => void;
  updateMultiple: (patch: Partial<HoldingFormState>) => void;
  lookupCep: (rawCep: string, onFound?: (address: AddressLookupResult) => void) => Promise<AddressLookupResult | null>;
  loadingCep: boolean;
}

export function CompanyDetailsBody({
  international, currency, legalName, taxNumber, form, totals, propertyValue,
  people, stakeholders, certidoes, update, updateMultiple, lookupCep, loadingCep,
}: CompanyDetailsBodyProps) {
  const perShare = computePerShare(form, propertyValue);

  return (
    <>
      <Section title="Identificação">
        <div className="grid gap-3 sm:grid-cols-2">
          <CompanyBasicInfoForm international={international} legalName={legalName} taxNumber={taxNumber} form={form} update={update} />
          {!international ? (
            <CompanyAddressFields form={form} update={update} updateMultiple={updateMultiple} lookupCep={lookupCep} loadingCep={loadingCep} />
          ) : null}
        </div>
      </Section>
      <Section title="Capital e administração">
        <CompanyCapitalFields currency={currency} international={international} form={form} update={update} people={people} />
        <CompanyShareholdersTable stakeholders={stakeholders} totals={totals} international={international} />
      </Section>
      <Section title={`Balanço (${currency})`}>
        <CompanyBalanceSection currency={currency} marketValue={totals.estimatedValue} propertyValue={propertyValue} form={form} update={update} />
      </Section>
      <CompanyPerShareBox values={perShare} international={international} />
      {!international ? <CompanyCertidaoList certidoes={certidoes} /> : null}
      <Section title="Observações">
        <Field label="Observações" value={form.notes} onChange={value => update("notes", value)} placeholder="Anotações internas sobre a holding." multiline />
      </Section>
    </>
  );
}
