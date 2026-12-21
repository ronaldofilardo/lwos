import { useState } from "react";
import type { FamilyFormData } from "../types";

const initial: FamilyFormData = { name: "", notes: "", objectives: [] };

export function useFamilyForm(onSubmit: (payload: FamilyFormData) => Promise<unknown>) {
  const [formValues, setFormValues] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const submit = async () => { setSubmitting(true); try { await onSubmit(formValues); setFormValues(initial); } finally { setSubmitting(false); } };
  return { formValues, setFormValues, submitting, submit };
}
