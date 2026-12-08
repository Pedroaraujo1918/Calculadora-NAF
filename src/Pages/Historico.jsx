import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSimulacao } from "../context/useSimulacao";
import Feedback from "../components/Feedback";
import { brl, data, dia, pct } from "../lib/formatacao";
import { exportarHistorico } from "../lib/csv";

const tamanho = 8;

function Resumo({ item }) {
  return <div>
    <p>Renda {brl(item.inputs.renda)} · Custos {brl(item.inputs.custos)}</p>
    <p>PF {brl(item.pf.total)} · PJ {brl(item.pj.total)}</p>
    <p>{item.anexo}{item.fatorR === null ? "" : " · Fator R " + pct(item.fatorR)}</p>
    <p><strong>{item.maisVantajoso === "Empate" ? "Empate" : "Menor carga: " + item.maisVantajoso}</strong></p>
  </div>;
}

export default function Historico() {
  const { simulacoes, profissoes, carregarHistorico, reabrir, excluir, status } = useSimulacao();
  const [filtros, setFiltros] = useState({ profissao: "", de: "", ate: "" });
  const [pagina, setPagina] = useState(1);
  const [selecionados, setSelecionados] = useState([]);
  const [comparando, setComparando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Consultar novamente ao entrar na página.
    void carregarHistorico();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const periodoInvalido = filtros.de && filtros.ate && filtros.de > filtros.ate;
  const filtradas = periodoInvalido ? [] : simulacoes.filter(item => {
    const dataItem = dia(item.criadoEm);
    return (!filtros.profissao || item.inputs.profissao === filtros.profissao) &&
      (!filtros.de || dataItem >= filtros.de) && (!filtros.ate || dataItem <= filtros.ate);
  });
  const paginas = Math.max(1, Math.ceil(filtradas.length / tamanho));
  const paginaAtual = Math.min(pagina, paginas);
  const visiveis = filtradas.slice((paginaAtual - 1) * tamanho, paginaAtual * tamanho);
  const comparadas = selecionados.map(id => simulacoes.find(item => item.id === id)).filter(Boolean);
  const carregando = status.historico?.estado === "carregando";
  const operacao = status.reabrir?.estado === "carregando" || status.excluir?.estado === "carregando";

  function atualizarFiltro({ target }) {
    setFiltros(anterior => ({ ...anterior, [target.name]: target.value }));
    setPagina(1);
  }

  function selecionar(id) {
    setComparando(false);
    setSelecionados(atual => atual.includes(id) ? atual.filter(item => item !== id) : atual.length < 3 ? [...atual, id] : atual);
  }

  async function abrir(id) {
    if (await reabrir(id)) navigate("/comparativo");
  }

  async function apagar(id) {
    if (window.confirm("Excluir esta simulação do histórico?") && await excluir(id)) {
      setSelecionados(atual => atual.filter(item => item !== id));
    }
  }

  return <section className="stack">
    <header className="title-row">
      <h1>Histórico de simulações</h1>
      <button className="secondary" onClick={() => exportarHistorico(filtradas)} disabled={!filtradas.length || carregando}>Exportar CSV</button>
    </header>
    <div className="card form">
      <div className="filtros">
        <label>Profissão<select name="profissao" value={filtros.profissao} onChange={atualizarFiltro}>
          <option value="">Todas</option>
          {profissoes.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}
        </select></label>
        <label>De<input type="date" name="de" value={filtros.de} onChange={atualizarFiltro} /></label>
        <label>Até<input type="date" name="ate" value={filtros.ate} onChange={atualizarFiltro} /></label>
      </div>
      <div className="acoes">
        <button className="secondary" onClick={() => setComparando(atual => !atual)} disabled={comparadas.length < 2}>
          {comparando && comparadas.length >= 2 ? "Fechar comparação" : "Comparar selecionadas"}
        </button>
        <p role="status">{comparadas.length} de até 3 selecionadas</p>
      </div>
    </div>
    {periodoInvalido && <p className="error" role="alert">A data inicial deve ser igual ou anterior à data final.</p>}
    <Feedback status={status.historico} carregando="Carregando histórico…" />
    <Feedback status={status.reabrir} carregando="Abrindo simulação…" />
    <Feedback status={status.excluir} carregando="Excluindo simulação…" />
    {comparando && comparadas.length >= 2 && <section className="stack" aria-label="Comparação de simulações">
      <h2>Comparação das simulações</h2>
      <div className="comparacao">{comparadas.map(item => <article className="card" key={item.id}>
        <h3>{item.profissao}</h3><p>{data(item.criadoEm)}</p><Resumo item={item} />
      </article>)}</div>
    </section>}
    {!carregando && status.historico?.estado === "sucesso" && !visiveis.length && !periodoInvalido &&
      <p role="status">Nenhuma simulação encontrada.</p>}
    {!carregando && visiveis.map(item => <article className="card" key={item.id}>
      <h2>{item.profissao}</h2><p>{data(item.criadoEm)}</p>
      <Resumo item={item} />
      <div className="acoes">
        <label className="check"><input type="checkbox" checked={selecionados.includes(item.id)} onChange={() => selecionar(item.id)}
          disabled={selecionados.length >= 3 && !selecionados.includes(item.id)} /> Selecionar para comparar</label>
        <button className="secondary" onClick={() => abrir(item.id)} disabled={operacao}>Reabrir</button>
        <button className="danger" onClick={() => apagar(item.id)} disabled={operacao}>Excluir</button>
      </div>
    </article>)}
    {paginas > 1 && <nav className="acoes" aria-label="Páginas do histórico">
      <button className="secondary" onClick={() => setPagina(paginaAtual - 1)} disabled={paginaAtual === 1}>Anterior</button>
      <span role="status">Página {paginaAtual} de {paginas}</span>
      <button className="secondary" onClick={() => setPagina(paginaAtual + 1)} disabled={paginaAtual === paginas}>Próxima</button>
    </nav>}
  </section>;
}
