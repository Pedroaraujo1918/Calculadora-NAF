import { prisma } from "../db.js";
import { ErroApi } from "../erros.js";
import { calcular } from "../regras/calculo.js";

const anoVigente = 2026;

function cliente(req) {
  const id = req.get("x-client-id");
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id ?? "")) {
    throw new ErroApi(400, "Identificador do navegador ausente ou inválido.");
  }
  return id.toLowerCase();
}

function chave(req) {
  const id = Number(req.params.id);
  if (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647) throw new ErroApi(404, "Simulação não encontrada.");
  return { id, cliente: cliente(req) };
}

function validarValor(valor, minimo, maximo, mensagem) {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < minimo || valor > maximo ||
      Math.abs(Math.round(valor * 100) - valor * 100) > 0.0001) {
    throw new ErroApi(400, mensagem);
  }
  return valor;
}

function apresentar(registro, resumo = false) {
  const { equilibrio, ...resultado } = registro.resultado;
  return {
    ...resultado,
    ...(resumo ? {} : { equilibrio }),
    id: registro.id,
    criadoEm: registro.criadoEm,
    ano: registro.ano
  };
}

export async function profissoes(_req, res) {
  res.json(await prisma.profissao.findMany({
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, usaFatorR: true }
  }));
}

export async function parametros(req, res) {
  const ano = req.query.ano ?? String(anoVigente);
  if (typeof ano !== "string" || !/^\d{4}$/.test(ano)) throw new ErroApi(400, "Informe um ano com quatro dígitos.");
  const registro = await prisma.parametroTributario.findUnique({ where: { ano: Number(ano) } });
  if (!registro) throw new ErroApi(404, "Parâmetros tributários não encontrados para o ano.");
  res.json(registro);
}

async function calcularEntrada(dados) {
  const { profissao, renda, custos, folha } = dados ?? {};
  if (typeof profissao !== "string" || !profissao) throw new ErroApi(400, "Selecione uma profissão válida.");
  const [atividade, parametro] = await Promise.all([
    prisma.profissao.findUnique({ where: { id: profissao } }),
    prisma.parametroTributario.findUnique({ where: { ano: anoVigente } })
  ]);
  if (!atividade) throw new ErroApi(400, "A profissão informada não existe.");
  if (!parametro) throw new Error("Execute a carga inicial dos parâmetros.");
  const entrada = {
    profissao,
    renda: validarValor(renda, 0.01, parametro.regras.rendaMaxima, "Informe uma renda maior que zero e de até R$ 15.000,00, com até duas casas decimais."),
    custos: validarValor(custos, 0, 9999999999.99, "Informe custos mensais não negativos, com até duas casas decimais."),
    folha: atividade.usaFatorR
      ? validarValor(folha, 0, 9999999999.99, "Informe a folha mensal, incluindo pró-labore, com até duas casas decimais.")
      : null
  };
  return { ...calcular(entrada, atividade, parametro.regras), ano: parametro.ano };
}

export async function previa(req, res) {
  res.json(await calcularEntrada(req.body));
}

export async function criar(req, res) {
  const dono = cliente(req);
  const { ano, ...resultado } = await calcularEntrada(req.body);
  const entrada = resultado.inputs;
  const registro = await prisma.simulacao.create({
    data: {
      cliente: dono, ano, profissaoId: entrada.profissao,
      renda: entrada.renda, custos: entrada.custos, folha: entrada.folha, resultado
    }
  });
  res.status(201).json(apresentar(registro));
}

export async function listar(req, res) {
  const registros = await prisma.simulacao.findMany({
    where: { cliente: cliente(req) },
    orderBy: [{ criadoEm: "desc" }, { id: "desc" }]
  });
  res.json(registros.map(registro => apresentar(registro, true)));
}

export async function obter(req, res) {
  const registro = await prisma.simulacao.findFirst({ where: chave(req) });
  if (!registro) throw new ErroApi(404, "Simulação não encontrada.");
  res.json(apresentar(registro));
}

export async function excluir(req, res) {
  const { count } = await prisma.simulacao.deleteMany({ where: chave(req) });
  if (!count) throw new ErroApi(404, "Simulação não encontrada.");
  res.status(204).end();
}

export async function resultadoParaEmail(req) {
  const registro = await prisma.simulacao.findFirst({ where: chave(req) });
  if (!registro) throw new ErroApi(404, "Simulação não encontrada.");
  return apresentar(registro);
}
