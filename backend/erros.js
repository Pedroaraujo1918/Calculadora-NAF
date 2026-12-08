export class ErroApi extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function tratarErro(erro, _req, res, next) {
  if (res.headersSent) return next(erro);
  if (erro instanceof ErroApi) return res.status(erro.status).json({ message: erro.message });
  if (erro.type === "entity.parse.failed") return res.status(400).json({ message: "Envie um JSON válido." });
  if (erro.type === "entity.too.large") return res.status(413).json({ message: "A requisição excede o limite de tamanho." });
  console.error(erro);
  return res.status(500).json({ message: "Não foi possível concluir a operação." });
}
