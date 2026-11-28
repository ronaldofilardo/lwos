-- Migration: torna CCIR e NIRF opcionais para imóveis rurais
-- Remove a constraint properties_rural_docs_ck que exigia ambos preenchidos.

ALTER TABLE "properties"
  DROP CONSTRAINT IF EXISTS "properties_rural_docs_ck";
