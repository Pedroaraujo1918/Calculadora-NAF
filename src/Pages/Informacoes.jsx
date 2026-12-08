import { useState } from "react";
import { useSimulacao } from "../context/useSimulacao";
import Feedback from "../components/Feedback";

export function Faq() {
  return <section className="card prose">
    <h1>Perguntas frequentes</h1>
    <details><summary>Como o Fator R é estimado?</summary><p>Informe as médias mensais de receita bruta e de folha com encargos e pró-labore dos últimos 12 meses. Para médico e dentista, um Fator R de pelo menos 28% aplica o Anexo III. Abaixo de 28%, aplica-se o Anexo V.</p></details>
    <details><summary>O que significam os resultados?</summary><p>São estimativas para comparar a carga tributária de PF e PJ. Na memória de cálculo, você encontra a base, a alíquota e o valor de cada tributo.</p></details>
    <details><summary>Como encontro uma simulação anterior?</summary><p>Abra o Histórico no mesmo navegador. Você pode filtrar as simulações, reabrir um resultado ou selecionar até três para comparar.</p></details>
    <details><summary>O que o link compartilhado contém?</summary><p>O link contém a profissão e os valores informados. Ao abri-lo, o comparativo aparece automaticamente, sem adicionar uma simulação ao histórico.</p></details>
  </section>;
}

export function Sobre() {
  const inicial = { nome: "", email: "", mensagem: "" };
  const [form, setForm] = useState(inicial);
  const { contato, status } = useSimulacao();
  const update = ({ target }) => setForm(atual => ({ ...atual, [target.name]: target.value }));

  async function enviar(event) {
    event.preventDefault();
    if (await contato(form)) setForm(inicial);
  }

  return <section className="prose">
    <h1>Sobre o NAF</h1>
    <p>O Núcleo de Apoio Contábil e Fiscal da Universidade Christus orienta a comunidade. Esta calculadora ajuda profissionais autônomos a estimar e comparar a tributação como Pessoa Física e Pessoa Jurídica.</p>
    <form className="card form" onSubmit={enviar}>
      <h2>Contato por e-mail</h2>
      <label>Nome <input name="nome" value={form.nome} onChange={update} required /></label>
      <label>E-mail <input name="email" type="email" value={form.email} onChange={update} required /></label>
      <label>Mensagem <textarea name="mensagem" rows="5" value={form.mensagem} onChange={update} required /></label>
      <Feedback status={status.contato} carregando="Enviando mensagem…" />
      <button className="primary" disabled={status.contato?.estado === "carregando"}>Enviar ao NAF</button>
    </form>
  </section>;
}
