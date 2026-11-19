-- Migration: adiciona CPF opcional do cônjuge do filho/neto/bisneto
-- Coluna nullable; não quebra registros existentes.

ALTER TABLE "people"
  ADD COLUMN IF NOT EXISTS "spouseCpf" varchar(20);
