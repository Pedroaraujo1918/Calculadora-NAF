import { Router } from "express";
import { criar, excluir, listar, obter, parametros, previa, profissoes } from "../controladores/simulacoes.js";
import { enviarResultado } from "../controladores/legado.js";

export const api = Router();
api.get("/profissoes", profissoes);
api.get("/parametros", parametros);
api.route("/simulacoes").post(criar).get(listar);
api.post("/simulacoes/previa", previa);
api.route("/simulacoes/:id").get(obter).delete(excluir);
api.post("/simulacoes/:id/email", enviarResultado);
