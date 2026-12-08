import { baixar, data, pct } from "./formatacao";

const moedaDecimal = valor => valor.toFixed(2).replace(".", ",");
const escapar = campo => '"' + String(campo).replaceAll('"', '""') + '"';

export function exportarHistorico(lista) {
  const linhas = [
    ["Data", "Profissão", "Renda", "Custos", "Folha", "Fator R", "Anexo", "Total PF", "Total PJ", "Menor carga"],
    ...lista.map(r => [
      data(r.criadoEm), r.profissao, moedaDecimal(r.inputs.renda), moedaDecimal(r.inputs.custos),
      r.inputs.folha === null ? "" : moedaDecimal(r.inputs.folha), r.fatorR === null ? "" : pct(r.fatorR),
      r.anexo, moedaDecimal(r.pf.total), moedaDecimal(r.pj.total), r.maisVantajoso
    ])
  ];
  const csv = "\uFEFF" + linhas.map(linha => linha.map(escapar).join(";")).join("\r\n");
  baixar(new Blob([csv], { type: "text/csv;charset=utf-8" }), "historico-naf.csv");
}
