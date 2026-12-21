import type { AppRole } from "./roles";

export function canEdit(role: AppRole | null | undefined): boolean {
  return role === "SOCIO" || role === "ANALISTA";
}

export function canReview(role: AppRole | null | undefined): boolean {
  return role === "SOCIO";
}

export function canManage(role: AppRole | null | undefined): boolean {
  return role === "SOCIO" || role === "ANALISTA";
}

export function isTeam(role: AppRole | null | undefined): boolean {
  return role === "SOCIO" || role === "ANALISTA" || role === "ADMIN";
}

export function isSocio(role: AppRole | null | undefined): boolean {
  return role === "SOCIO";
}

export function isClient(role: AppRole | null | undefined): boolean {
  return role === "CLIENTE";
}

export function isAdmin(role: AppRole | null | undefined): boolean {
  return role === "SOCIO" || role === "ADMIN";
}

export function isPlatformAdmin(role: AppRole | null | undefined): boolean {
  return role === "ADMIN";
}

export function canCreate(role: AppRole | null | undefined): boolean {
  return role === "SOCIO" || role === "ANALISTA";
}
