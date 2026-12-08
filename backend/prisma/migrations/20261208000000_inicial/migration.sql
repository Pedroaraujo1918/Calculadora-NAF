CREATE TABLE "Profissao" (
  "id" TEXT PRIMARY KEY,
  "nome" TEXT NOT NULL,
  "usaFatorR" BOOLEAN NOT NULL,
  "anexoPadrao" TEXT
);

CREATE TABLE "ParametroTributario" (
  "ano" INTEGER PRIMARY KEY,
  "regras" JSONB NOT NULL
);

CREATE TABLE "Simulacao" (
  "id" SERIAL PRIMARY KEY,
  "cliente" TEXT NOT NULL,
  "profissaoId" TEXT NOT NULL,
  "ano" INTEGER NOT NULL,
  "renda" DECIMAL(12,2) NOT NULL,
  "custos" DECIMAL(12,2) NOT NULL,
  "folha" DECIMAL(12,2),
  "resultado" JSONB NOT NULL,
  "criadoEm" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Simulacao_profissaoId_fkey" FOREIGN KEY ("profissaoId") REFERENCES "Profissao" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Simulacao_ano_fkey" FOREIGN KEY ("ano") REFERENCES "ParametroTributario" ("ano") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "Simulacao_cliente_criadoEm_id_idx" ON "Simulacao" ("cliente", "criadoEm", "id");

CREATE TABLE "Usuario" (
  "id" SERIAL PRIMARY KEY,
  "nome" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "senhaHash" TEXT NOT NULL
);

CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario" ("email");
