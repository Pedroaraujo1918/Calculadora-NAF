import { useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import Feedback from "../components/Feedback";
import { Composicao, Equilibrio } from "../components/Graficos";
import Tributos from "../components/Tributos";
import { useSimulacao } from "../context/useSimulacao";
import { brl, pct } from "../lib/formatacao";
import { baixarPdf } from "../lib/pdf";
import { solicitar } from "../lib/api";

export default function Resultado() {
  const { resultado, mensagemEmail } = useSimulacao();
  const [params] = useSearchParams();
  const consulta = params.toString();
  if (consulta) return <ComparativoCompartilhado key={consulta} consulta={consulta} />;
  if (!resultado) return <Navigate to="/" replace />;
  return <ExibirResultado key={resultado.id} resultado={resultado} mensagemEmail={mensagemEmail} />;
}

function ComparativoCompartilhado({ consulta }) {
  const [resposta, setResposta] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(consulta);
    const entrada = { profissao: params.get("profissao") };
    for (const campo of ["renda", "custos", "folha"]) {
      const valor = params.get(campo);
      if (valor?.trim()) entrada[campo] = Number(valor);
    }
    const controller = new AbortController();
    solicitar("/api/simulacoes/previa", { method: "POST", body: entrada, signal: controller.signal })
      .then(setResposta)
      .catch(falha => {
        if (!controller.signal.aborted) setErro(falha.message);
      });
    return () => controller.abort();
  }, [consulta]);

  if (resposta) return <ExibirResultado resultado={resposta} />;
  return <section className="stack">
    <h1>Comparativo compartilhado</h1>
    {erro ? <>
      <p className="error" role="alert">{erro}</p>
      <Link to="/">Voltar à calculadora</Link>
    </> : <p role="status">Carregando o comparativo…</p>}
  </section>;
}

function ExibirResultado({ resultado, mensagemEmail }) {
  const [link, setLink] = useState("");
  const [copiado, setCopiado] = useState(false);

  async function compartilhar() {
    const url = new URL("/comparativo", window.location.origin);
    for (const [campo, valor] of Object.entries(resultado.inputs)) {
      if (valor !== null) url.searchParams.set(campo, String(valor));
    }
    setLink(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return <section className="stack">
    <header className="title-row">
      <div><h1>Comparativo PF e PJ</h1><p>{resultado.profissao} · Ano-base {resultado.ano}</p></div>
      <div className="acoes">
        <button className="secondary" onClick={() => baixarPdf(resultado)}>Baixar PDF</button>
        <button className="secondary" onClick={compartilhar}>Compartilhar por link</button>
      </div>
    </header>
    {link && <div className="card">
      <label>Link da simulação<input value={link} readOnly onFocus={event => event.target.select()} /></label>
      <p role="status">{copiado ? "Link copiado." : "Selecione e copie o endereço acima."} O endereço inclui os valores informados.</p>
    </div>}
    <Feedback status={mensagemEmail?.id === undefined || mensagemEmail.id === resultado.id ? mensagemEmail : undefined} carregando="Enviando comparativo por e-mail…" />
    <div className="winner">
      <strong>{resultado.maisVantajoso === "Empate" ? "PF e PJ têm a mesma carga estimada." : resultado.maisVantajoso + " tem a menor carga estimada."}</strong>
      <p>Diferença mensal de {brl(resultado.diferenca)}.</p>
      <p>{resultado.anexo}{resultado.fatorR === null ? "" : " · Fator R estimado: " + pct(resultado.fatorR)}</p>
    </div>
    <div className="result-grid"><Tributos dados={resultado.pf} regime="PF" /><Tributos dados={resultado.pj} regime="PJ" /></div>
    <Composicao resultado={resultado} />
    <Equilibrio resultado={resultado} />
    <Link to="/">Nova simulação</Link>
  </section>;
}
