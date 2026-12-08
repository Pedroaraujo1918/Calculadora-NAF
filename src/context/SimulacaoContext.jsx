import { useEffect, useState } from "react";
import { solicitar } from "../lib/api";
import { Contexto } from "./useSimulacao";

const vazio = { estado: "inicial", mensagem: "" };

export function SimulacaoProvider({ children }) {
  const [profissoes, setProfissoes] = useState([]);
  const [condicaoProfissoes, setCondicaoProfissoes] = useState(vazio);
  const [simulacoes, setSimulacoes] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [status, setStatus] = useState({});
  const [mensagemEmail, setMensagemEmail] = useState(vazio);

  useEffect(() => {
    const abort = new AbortController();
    solicitar("/api/profissoes", { signal: abort.signal }).then(lista => {
      setProfissoes(lista);
      setCondicaoProfissoes({ estado: "sucesso" });
    }).catch(erro => {
      if (!abort.signal.aborted) setCondicaoProfissoes({ estado: "erro", mensagem: erro.message });
    });
    return () => abort.abort();
  }, []);

  async function executar(acao, funcao, mensagem = "") {
    const registrar = (estado, texto = "") => setStatus(anterior => ({ ...anterior, [acao]: { estado, mensagem: texto } }));
    registrar("carregando");
    try {
      const resposta = await funcao();
      registrar("sucesso", mensagem);
      return resposta;
    } catch (erro) {
      registrar("erro", erro.message);
      return null;
    }
  }

  async function simular(entrada, email) {
    const resposta = await executar("simular", () => solicitar("/api/simulacoes", { method: "POST", body: entrada }));
    if (!resposta) return false;
    setResultado(resposta);
    setMensagemEmail(vazio);
    if (email) {
      setMensagemEmail({ estado: "carregando", mensagem: "Enviando comparativo por e-mail…" });
      solicitar("/api/simulacoes/" + resposta.id + "/email", { method: "POST", body: { email } })
        .then(dados => setMensagemEmail({ estado: "sucesso", mensagem: dados.message, id: resposta.id }))
        .catch(erro => setMensagemEmail({ estado: "erro", mensagem: erro.message, id: resposta.id }));
    }
    return true;
  }

  async function carregarHistorico() {
    const lista = await executar("historico", () => solicitar("/api/simulacoes"));
    if (lista) setSimulacoes(lista);
  }

  async function reabrir(id) {
    const resposta = await executar("reabrir", () => solicitar("/api/simulacoes/" + id));
    if (!resposta) return false;
    setResultado(resposta);
    setMensagemEmail(vazio);
    return true;
  }

  async function excluir(id) {
    return executar("excluir", async () => {
      await solicitar("/api/simulacoes/" + id, { method: "DELETE" });
      setSimulacoes(lista => lista.filter(item => item.id !== id));
      setResultado(atual => atual?.id === id ? null : atual);
      return true;
    }, "Simulação excluída.");
  }

  const contato = body => executar("contato", async () => {
    const resposta = await solicitar("/api/contato", { method: "POST", body });
    return resposta;
  }, "Mensagem enviada ao NAF.");

  return <Contexto.Provider value={{
    profissoes, condicaoProfissoes, resultado, simulacoes, status, mensagemEmail,
    simular, carregarHistorico, reabrir, excluir, contato
  }}>{children}</Contexto.Provider>;
}
