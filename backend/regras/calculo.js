const arredondar = valor => Math.round((valor + Number.EPSILON) * 100) / 100;
const centavos = valor => Math.round(valor * 100);
const primeiraFaixa = (faixas, base) => faixas.find(faixa => faixa.ate === null || base <= faixa.ate);

function apurar(renda, custos, folha, profissao, regras) {
  const { irpf, pj, transicao } = regras;
  const base = arredondar(Math.max(0, renda - Math.max(custos, irpf.descontoSimplificado)));
  const { aliquota, deducao } = primeiraFaixa(irpf.faixas, base);
  const antesRedutor = arredondar(Math.max(0, base * aliquota - deducao));
  const limite = irpf.redutor;
  const desconto = renda <= limite.ateIntegral ? limite.integral
    : renda <= limite.ateParcial ? Math.max(0, limite.intercepto - limite.coeficiente * renda) : 0;
  const redutor = arredondar(Math.min(antesRedutor, desconto));
  const imposto = arredondar(antesRedutor - redutor);

  const receita12 = arredondar(renda * regras.meses);
  const folha12 = folha === null ? null : arredondar(folha * regras.meses);
  const fatorR = profissao.usaFatorR ? folha12 / receita12 : null;
  // Compara a folha mínima em centavos para preservar o limite inclusivo de 28%.
  const folhaMinima = Math.ceil(centavos(receita12) * regras.fatorRMinimo - 1e-8);
  const anexo = profissao.usaFatorR ? (centavos(folha12) >= folhaMinima ? "III" : "V") : profissao.anexoPadrao;
  const faixa = primeiraFaixa(pj.simples[anexo], receita12);
  const aliquotaSimples = (receita12 * faixa.aliquota - faixa.deducao) / receita12;
  const simples = arredondar(renda * aliquotaSimples);
  const proLabore = arredondar(Math.max(renda * pj.proLabore.percentual, pj.proLabore.minimo));
  const baseInss = Math.min(proLabore, pj.inss.teto);
  const inss = arredondar(baseInss * pj.inss.aliquota);
  const cbs = transicao.aplicaAoSimples ? arredondar(renda * transicao.cbs) : 0;
  const ibs = transicao.aplicaAoSimples ? arredondar(renda * transicao.ibs) : 0;
  return {
    fatorR, receita12, folha12, anexo: "Anexo " + anexo,
    pf: {
      total: imposto,
      memoria: [{ tributo: "IRPF", base, aliquota, deducao, redutor, valor: imposto }]
    },
    pj: {
      total: arredondar(simples + inss + cbs + ibs),
      memoria: [
        { tributo: "Simples Nacional (DAS)", base: renda, aliquota: aliquotaSimples, valor: simples },
        { tributo: "INSS sobre pró-labore", base: baseInss, aliquota: pj.inss.aliquota, valor: inss },
        { tributo: "CBS (transição)", base: transicao.aplicaAoSimples ? renda : 0, aliquota: transicao.aplicaAoSimples ? transicao.cbs : 0, aliquotaReferencia: transicao.cbs, valor: cbs },
        { tributo: "IBS (transição)", base: transicao.aplicaAoSimples ? renda : 0, aliquota: transicao.aplicaAoSimples ? transicao.ibs : 0, aliquotaReferencia: transicao.ibs, valor: ibs }
      ]
    }
  };
}

function pontoEquilibrio(inputs, profissao, regras) {
  const maximo = centavos(regras.rendaMaxima);
  const pontos = new Set([1, maximo, centavos(inputs.renda)]);
  for (let renda = 10000; renda < maximo; renda += 10000) pontos.add(renda);

  if (profissao.usaFatorR) {
    const limite = Math.floor(centavos(inputs.folha) / regras.fatorRMinimo + 1e-8);
    for (const renda of [limite, limite + 1]) {
      if (renda >= 1 && renda <= maximo) pontos.add(renda);
    }
  }
  const avaliar = rendaCentavos => {
    const renda = rendaCentavos / 100;
    const { pf, pj, anexo } = apurar(renda, inputs.custos, inputs.folha, profissao, regras);
    return { renda, pf: pf.total, pj: pj.total, anexo, vantajosa: pj.total < pf.total };
  };
  const ordenados = [...pontos].sort((a, b) => a - b);
  let inicio = null;
  const faixas = [];
  const serie = [];
  let anterior;
  for (const renda of ordenados) {
    const atual = avaliar(renda);
    if (anterior && anterior.vantajosa !== atual.vantajosa) {
      let inferior = centavos(anterior.renda);
      let superior = renda;
      while (superior - inferior > 1) {
        const meio = Math.floor((inferior + superior) / 2);
        if (avaliar(meio).vantajosa === anterior.vantajosa) inferior = meio;
        else superior = meio;
      }
      if (anterior.vantajosa) {
        faixas.push({ de: inicio, ate: inferior / 100 });
        inicio = null;
      } else inicio = superior / 100;
    } else if (!anterior && atual.vantajosa) inicio = atual.renda;
    serie.push({ renda: atual.renda, pf: atual.pf, pj: atual.pj, anexo: atual.anexo });
    anterior = atual;
  }
  if (inicio !== null) faixas.push({ de: inicio, ate: regras.rendaMaxima });
  return { serie, faixas };
}

export function calcular(inputs, profissao, regras) {
  const calculo = apurar(inputs.renda, inputs.custos, inputs.folha, profissao, regras);
  const diferenca = arredondar(Math.abs(calculo.pf.total - calculo.pj.total));
  return {
    inputs,
    profissao: profissao.nome,
    ...calculo,
    maisVantajoso: diferenca === 0 ? "Empate" : calculo.pf.total < calculo.pj.total ? "PF" : "PJ",
    diferenca,
    equilibrio: pontoEquilibrio(inputs, profissao, regras)
  };
}
