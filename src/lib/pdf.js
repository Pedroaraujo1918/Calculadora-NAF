import { jsPDF } from "jspdf";
import { baixar, brl, data, pct } from "./formatacao";

export function baixarPdf(r) {
  const pdf = new jsPDF();
  const margem = 15;
  let y = 20;

  function texto(valor, tamanho = 10, negrito = false) {
    pdf.setFont("helvetica", negrito ? "bold" : "normal");
    pdf.setFontSize(tamanho);
    const linhas = pdf.splitTextToSize(valor, 180);
    if (y + linhas.length * 5 > 277) {
      pdf.addPage();
      y = 20;
    }
    pdf.text(linhas, margem, y);
    y += linhas.length * 5 + 2;
  }

  texto("NAF | Universidade Christus", 16, true);
  texto("Comparativo tributário PF e PJ", 14, true);
  texto("Emissão: " + data(new Date()) + " (horário de Fortaleza)");
  texto("Os valores são estimativos e não substituem orientação profissional.");
  texto(r.profissao + " | Renda: " + brl(r.inputs.renda) + " | Custos: " + brl(r.inputs.custos));
  texto(r.anexo + (r.fatorR === null ? "" : " | Fator R estimado: " + pct(r.fatorR)));
  texto(r.maisVantajoso === "Empate" ? "Resultado: empate" : "Menor carga: " + r.maisVantajoso + " | Diferença: " + brl(r.diferenca));
  y += 4;

  texto("Gráfico comparativo dos tributos", 12, true);
  const maximo = Math.max(r.pf.total, r.pj.total, 1);
  for (const [regime, valor, cor] of [["PF", r.pf.total, "#0964ad"], ["PJ", r.pj.total, "#137c5b"]]) {
    texto(regime + "  " + brl(valor));
    pdf.setFillColor("#e0e6ed");
    pdf.rect(margem, y - 3, 180, 4, "F");
    if (valor > 0) {
      pdf.setFillColor(cor);
      pdf.rect(margem, y - 3, 180 * valor / maximo, 4, "F");
    }
    y += 8;
  }

  for (const [nome, regime] of [["Pessoa Física", r.pf], ["Pessoa Jurídica", r.pj]]) {
    texto("Memória de cálculo — " + nome, 12, true);
    for (const item of regime.memoria) {
      texto(item.tributo + " | Base: " + brl(item.base) + " | Alíquota: " + pct(item.aliquota) + " | Valor: " + brl(item.valor));
      if (item.deducao) texto("Parcela a deduzir: " + brl(item.deducao));
      if (item.redutor) texto("Redutor de 2026: " + brl(item.redutor));
      if (item.aliquotaReferencia !== undefined) texto("Alíquota de referência: " + pct(item.aliquotaReferencia));
    }
    y += 4;
  }

  baixar(pdf.output("blob"), "comparativo-naf.pdf");
}
