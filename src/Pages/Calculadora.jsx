import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useSimulacao } from "../context/useSimulacao";
import Feedback from "../components/Feedback";

export default function Calculadora() {
  const [params] = useSearchParams();
  if (["profissao", "renda", "custos"].every(campo => params.has(campo))) {
    return <Navigate to={"/comparativo?" + params.toString()} replace />;
  }
  return <Formulario key={params.toString()} params={params} />;
}

function Formulario({ params }) {
  const [form, setForm] = useState(() => Object.fromEntries(
    ["profissao", "renda", "custos", "folha"].map(campo => [campo, params.get(campo) ?? ""])
  ));
  const [enviar, setEnviar] = useState(false);
  const [email, setEmail] = useState("");
  const { profissoes, condicaoProfissoes, status, simular } = useSimulacao();
  const navigate = useNavigate();
  const atividade = profissoes.find(item => item.id === form.profissao);
  const update = ({ target }) => setForm(anterior => ({ ...anterior, [target.name]: target.value }));
  const processando = status.simular?.estado === "carregando";

  async function submit(event) {
    event.preventDefault();
    const entrada = {
      profissao: atividade?.id,
      renda: Number(form.renda), custos: Number(form.custos),
      ...(atividade?.usaFatorR ? { folha: Number(form.folha) } : {})
    };
    if (await simular(entrada, enviar ? email : "")) navigate("/comparativo");
  }

  return <section>
    <header className="hero">
      <p className="eyebrow">NAF · Universidade Christus</p>
      <h1>Calculadora tributária PF e PJ</h1>
      <p>Compare os tributos estimados para rendas de até R$ 15.000 por mês.</p>
    </header>
    <form className="card form" onSubmit={submit}>
      <h2>Dados da simulação</h2>
      <Feedback status={condicaoProfissoes.estado === "inicial" ? { estado: "carregando" } : condicaoProfissoes} carregando="Carregando profissões…" />
      <div className="grid">
        <label>Profissão
          <select name="profissao" value={atividade?.id ?? ""} onChange={update} required disabled={!profissoes.length || processando}>
            <option value="">Selecione uma profissão</option>
            {profissoes.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}
          </select>
        </label>
        <label>Renda mensal (R$)
          <input name="renda" type="number" min="0.01" max="15000" step="0.01" value={form.renda} onChange={update} required
            aria-describedby={atividade?.usaFatorR ? "fator-r-ajuda" : undefined} />
        </label>
        <label>Custos mensais (R$)
          <input name="custos" type="number" min="0" step="0.01" value={form.custos} onChange={update} required />
        </label>
        {atividade?.usaFatorR && <label>Folha e pró-labore mensais (R$)
          <input name="folha" type="number" min="0" step="0.01" value={form.folha} onChange={update} required aria-describedby="fator-r-ajuda" />
        </label>}
      </div>
      {atividade?.usaFatorR && <p id="fator-r-ajuda">Para estimar o Fator R, informe as médias mensais da receita bruta e da folha com encargos e pró-labore dos últimos 12 meses.</p>}
      <label className="check"><input type="checkbox" checked={enviar} onChange={event => setEnviar(event.target.checked)} /> Receber o comparativo por e-mail</label>
      {enviar && <label>E-mail <input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>}
      <Feedback status={status.simular} carregando="Calculando e salvando a simulação…" />
      <button className="primary" disabled={!profissoes.length || processando}>Calcular e comparar</button>
    </form>
  </section>;
}
