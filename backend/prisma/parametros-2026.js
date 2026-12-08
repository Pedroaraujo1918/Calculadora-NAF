export const profissoes = [
  { id: "psicologo", nome: "Psicólogo(a)", usaFatorR: false, anexoPadrao: "III" },
  { id: "arquiteto", nome: "Arquiteto(a)", usaFatorR: false, anexoPadrao: "III" },
  { id: "advogado", nome: "Advogado(a)", usaFatorR: false, anexoPadrao: "III" },
  { id: "medico", nome: "Médico(a)", usaFatorR: true },
  { id: "dentista", nome: "Dentista", usaFatorR: true },
];

export const regras = {
  rendaMaxima: 15000,
  meses: 12,
  fatorRMinimo: 0.28,
  irpf: {
    faixas: [
      { ate: 2428.80, aliquota: 0, deducao: 0 },
      { ate: 2826.65, aliquota: 0.075, deducao: 182.16 },
      { ate: 3751.05, aliquota: 0.15, deducao: 394.16 },
      { ate: 4664.68, aliquota: 0.225, deducao: 675.49 },
      { ate: null, aliquota: 0.275, deducao: 908.73 }
    ],
    descontoSimplificado: 607.20,
    redutor: { ateIntegral: 5000, ateParcial: 7350, integral: 312.89, intercepto: 978.62, coeficiente: 0.133145 }
  },
  pj: {
    simples: {
      III: [
        { ate: 180000, aliquota: 0.06, deducao: 0 },
        { ate: 360000, aliquota: 0.112, deducao: 9360 },
        { ate: 720000, aliquota: 0.135, deducao: 17640 },
        { ate: 1800000, aliquota: 0.16, deducao: 35640 },
        { ate: 3600000, aliquota: 0.21, deducao: 125640 },
        { ate: 4800000, aliquota: 0.33, deducao: 648000 }
      ],
      V: [
        { ate: 180000, aliquota: 0.155, deducao: 0 },
        { ate: 360000, aliquota: 0.18, deducao: 4500 },
        { ate: 720000, aliquota: 0.195, deducao: 9900 },
        { ate: 1800000, aliquota: 0.205, deducao: 17100 },
        { ate: 3600000, aliquota: 0.23, deducao: 62100 },
        { ate: 4800000, aliquota: 0.305, deducao: 540000 }
      ]
    },
    proLabore: { percentual: 0.28, minimo: 1621 },
    inss: { aliquota: 0.11, teto: 8475.55 }
  },
  transicao: { cbs: 0.009, ibs: 0.001, aplicaAoSimples: false }
};
