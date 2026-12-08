import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { prisma } from "../db.js";
import { ErroApi } from "../erros.js";
import { resultadoParaEmail } from "./simulacoes.js";

const scryptAsync = promisify(scrypt);
const emailValido = value => typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const moeda = value => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

export async function registrar(req, res) {
  const { nome, email, senha } = req.body ?? {};
  if (typeof nome !== "string" || !nome.trim() || !emailValido(email) || typeof senha !== "string" || !senha || senha.length > 512) {
    throw new ErroApi(400, "Preencha nome, e-mail e senha válidos.");
  }
  const salt = randomBytes(16).toString("hex");
  const digest = await scryptAsync(senha, salt, 64);
  try {
    const { id } = await prisma.usuario.create({
      data: { nome: nome.trim(), email: email.toLowerCase(), senhaHash: salt + ":" + digest.toString("hex") },
      select: { id: true }
    });
    res.status(201).json({ message: "Usuário registrado com sucesso.", userId: id });
  } catch (erro) {
    if (erro.code === "P2002") throw new ErroApi(409, "E-mail já registrado.");
    throw erro;
  }
}

export async function login(req, res) {
  const { email, senha } = req.body ?? {};
  if (!emailValido(email) || typeof senha !== "string" || senha.length > 512) throw new ErroApi(401, "Credenciais inválidas.");
  const registro = await prisma.usuario.findUnique({ where: { email: email.toLowerCase() } });
  if (!registro) throw new ErroApi(401, "Credenciais inválidas.");
  const [salt, hash] = registro.senhaHash.split(":");
  const digest = await scryptAsync(senha, salt, 64);
  if (!timingSafeEqual(digest, Buffer.from(hash, "hex"))) throw new ErroApi(401, "Credenciais inválidas.");
  if (!process.env.JWT_SECRET) throw new ErroApi(503, "Configure JWT_SECRET para usar o login.");
  const user = { id: registro.id, nome: registro.nome, email: registro.email };
  res.json({ message: "Login bem-sucedido.", token: jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "1h" }), user });
}

function transporteEmail() {
  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) throw new ErroApi(503, "O serviço de e-mail ainda não está configurado.");
  return nodemailer.createTransport({ service: "gmail", auth: { user: EMAIL_USER, pass: EMAIL_PASS } });
}

export async function enviarContato(req, res) {
  const { nome, email, mensagem } = req.body ?? {};
  if (typeof nome !== "string" || !nome.trim() || !emailValido(email) || typeof mensagem !== "string" || !mensagem.trim()) {
    throw new ErroApi(400, "Preencha nome, e-mail e mensagem válidos.");
  }
  if (!process.env.NAF_EMAIL) throw new ErroApi(503, "O endereço do NAF ainda não está configurado.");
  await transporteEmail().sendMail({
    from: process.env.EMAIL_USER, to: process.env.NAF_EMAIL, replyTo: email,
    subject: "Dúvida sobre a calculadora NAF", text: nome + "\n\n" + mensagem
  });
  res.json({ message: "Mensagem enviada ao NAF." });
}

export async function enviarResultado(req, res) {
  const { email } = req.body ?? {};
  if (!emailValido(email)) throw new ErroApi(400, "Informe um e-mail válido.");
  const r = await resultadoParaEmail(req);
  await transporteEmail().sendMail({
    from: process.env.EMAIL_USER, to: email, subject: "Comparativo tributário PF e PJ | NAF",
    text: [
      "NAF — Universidade Christus",
      "Profissão: " + r.profissao,
      "Renda mensal: " + moeda(r.inputs.renda),
      "Custos mensais: " + moeda(r.inputs.custos),
      "Tributos PF: " + moeda(r.pf.total),
      "Tributos PJ: " + moeda(r.pj.total),
      "Resultado: " + r.maisVantajoso + " (" + moeda(r.diferenca) + " de diferença)",
      r.anexo + (r.fatorR === null ? "" : " | Fator R: " + (r.fatorR * 100).toFixed(2) + "%"),
      "Os valores são estimativos."
    ].join("\n")
  });
  res.json({ message: "Comparativo enviado por e-mail." });
}
