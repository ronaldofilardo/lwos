import { hoje, idadeEmAnosCompletos, isDataIsoValida } from "@shared/validation";
import { formatDateOnlyBR } from "@shared/validation/datas";
import { vinculoLabels, type Vinculo } from "@/features/families/types";
import type { BirthdayPerson } from "./types";

export function formatBirthdayDate(birthDate: string | null): string {
  if (!birthDate) return "Não informada";
  return isDataIsoValida(birthDate) ? formatDateOnlyBR(birthDate) : "Data inválida";
}

export function formatBirthdayVinculo(vinculo: Vinculo | null): string {
  return vinculo === "TITULAR" || vinculo === "CONJUGE" ? vinculoLabels[vinculo] : "Outros";
}

export function getBirthdayAge(birthDate: string | null, referenceDate: string = hoje()): number | null {
  if (!birthDate || !isDataIsoValida(birthDate)) return null;
  const age = idadeEmAnosCompletos(birthDate, referenceDate);
  return age >= 0 ? age : null;
}

function resolveMonthDayForYear(birthDate: string, year: number): [number, number] {
  const birthMonth = Number(birthDate.slice(5, 7));
  const birthDay = Number(birthDate.slice(8, 10));
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  if (birthMonth === 2 && birthDay === 29 && !isLeapYear) return [3, 1];
  return [birthMonth, birthDay];
}

export function isBirthdayThisWeek(birthDate: string | null, referenceDate: string = hoje()): boolean {
  if (!birthDate || !isDataIsoValida(birthDate) || !isDataIsoValida(referenceDate)) return false;
  const [year, month, day] = referenceDate.split("-").map(Number);
  const mondayOffset = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
  const [birthdayMonth, birthdayDay] = resolveMonthDayForYear(birthDate, year);
  for (let offset = 0; offset < 7; offset += 1) {
    const weekDate = new Date(Date.UTC(year, month - 1, day - mondayOffset + offset));
    if (weekDate.getUTCMonth() + 1 === birthdayMonth && weekDate.getUTCDate() === birthdayDay) return true;
  }
  return false;
}

export function hasBirthdaysThisWeek(people: readonly BirthdayPerson[], referenceDate: string = hoje()): boolean {
  return people.some(person => isBirthdayThisWeek(person.birthDate, referenceDate));
}

export function sortBirthdayPeople(people: readonly BirthdayPerson[]): BirthdayPerson[] {
  const keyOf = (person: BirthdayPerson) =>
    person.birthDate && isDataIsoValida(person.birthDate) ? person.birthDate.slice(5) : "99-99";
  return [...people].sort((first, second) =>
    keyOf(first).localeCompare(keyOf(second)) || first.fullName.localeCompare(second.fullName, "pt-BR")
  );
}
