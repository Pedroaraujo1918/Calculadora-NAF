import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { profissoes, regras } from "./parametros-2026.js";

const prisma = new PrismaClient();
try {
  await prisma.$transaction([
    ...profissoes.map(profissao => prisma.profissao.upsert({
      where: { id: profissao.id },
      create: profissao,
      update: {}
    })),
    prisma.parametroTributario.upsert({
      where: { ano: 2026 },
      create: { ano: 2026, regras },
      update: {}
    })
  ]);
  console.log("Profissões e parâmetros tributários de 2026 disponíveis.");
} finally {
  await prisma.$disconnect();
}
