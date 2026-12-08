import { brl, pct } from "../lib/formatacao";

export default function Tributos({ dados, regime }) {
  return <article className="card">
    <h2>{regime === "PF" ? "Pessoa Física (PF)" : "Pessoa Jurídica (PJ)"}</h2>
    <p className="total">Total estimado: {brl(dados.total)}</p>
    <h3>Memória de cálculo</h3>
    <ul className="tributos">
      {dados.memoria.map(t => <li key={t.tributo}>
        <strong>{t.tributo} · {brl(t.valor)}</strong>
        <span>Base {brl(t.base)} · Alíquota aplicada {pct(t.aliquota)}</span>
        {!!t.deducao && <span>Parcela a deduzir {brl(t.deducao)}</span>}
        {!!t.redutor && <span>Redução de 2026 {brl(t.redutor)}</span>}
        {t.aliquotaReferencia !== undefined && <span>Alíquota de referência em 2026: {pct(t.aliquotaReferencia)}</span>}
      </li>)}
    </ul>
  </article>;
}
