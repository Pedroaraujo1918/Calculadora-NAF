import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import { brl } from "../lib/formatacao";

const cores = ["#0964ad", "#137c5b", "#af6100", "#864fc0", "#b63551", "#667084"];
const coresEscuro = ["#72b5ef", "#57d1a6", "#ffb658", "#cca3ff", "#fa94ab", "#b9c4d7"];

function useGrafico(montar, dados) {
  const ref = useRef(null);
  useEffect(() => {
    const desenhar = () => {
      const escuro = document.documentElement.dataset.theme === "dark";
      const tema = { cores: escuro ? coresEscuro : cores, texto: escuro ? "#edf5ff" : "#172033", grade: escuro ? "#49576d" : "#d9e2ef" };
      return new Chart(ref.current, montar(dados, tema));
    };
    let chart = desenhar();
    const observar = new MutationObserver(() => {
      chart.destroy();
      chart = desenhar();
    });
    observar.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      observar.disconnect();
      chart.destroy();
    };
  }, [montar, dados]);
  return ref;
}

function dadosComposicao(resultado, tema) {
  const tributos = [...resultado.pf.memoria, ...resultado.pj.memoria];
  return {
    type: "bar",
    data: {
      labels: ["PF", "PJ"],
      datasets: tributos.map((t, i) => ({
        label: t.tributo,
        data: i < resultado.pf.memoria.length ? [t.valor, 0] : [0, t.valor],
        backgroundColor: tema.cores[i % tema.cores.length]
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: {
        filter: item => item.raw > 0,
        callbacks: { label: item => item.dataset.label + ": " + brl(item.raw) }
      } },
      scales: {
        x: { stacked: true, ticks: { color: tema.texto } },
        y: { stacked: true, beginAtZero: true, ticks: { color: tema.texto }, grid: { color: tema.grade } }
      }
    }
  };
}

function dadosEquilibrio(resultado, tema) {
  const { serie, faixas } = resultado.equilibrio;
  const maximo = serie.at(-1).renda;
  return {
    type: "line",
    plugins: [{
      id: "faixas-pj",
      beforeDatasetsDraw({ ctx, chartArea, scales }) {
        ctx.save();
        ctx.fillStyle = tema.cores[1] + "25";
        for (const faixa of faixas) {
          const inicio = scales.x.getPixelForValue(faixa.de);
          const fim = scales.x.getPixelForValue(faixa.ate);
          ctx.fillRect(inicio, chartArea.top, fim - inicio, chartArea.height);
        }
        ctx.restore();
      }
    }],
    data: {
      datasets: ["PF", "PJ"].map((regime, i) => ({
        label: regime,
        data: serie.map(p => ({ x: p.renda, y: p[regime.toLowerCase()] })),
        borderColor: tema.cores[i], backgroundColor: tema.cores[i],
        borderDash: i ? [7, 4] : undefined, pointRadius: 0
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: "nearest", intersect: false },
      plugins: {
        legend: { labels: { color: tema.texto } },
        tooltip: { callbacks: { label: item => item.dataset.label + ": " + brl(item.parsed.y) } }
      },
      scales: {
        x: { type: "linear", min: 0, max: maximo, ticks: { color: tema.texto }, grid: { color: tema.grade },
          title: { display: true, color: tema.texto, text: "Renda mensal (R$)" } },
        y: { beginAtZero: true, ticks: { color: tema.texto }, grid: { color: tema.grade },
          title: { display: true, color: tema.texto, text: "Tributos (R$)" } }
      }
    }
  };
}

export function Composicao({ resultado }) {
  const ref = useGrafico(dadosComposicao, resultado);
  const tributos = [...resultado.pf.memoria, ...resultado.pj.memoria];
  return <article className="card">
    <h2>Composição dos tributos</h2>
    <div className="chart-panel"><canvas ref={ref} aria-hidden="true" /></div>
    <ul className="legenda">
      {tributos.map((t, i) => <li key={t.tributo}>
        <span className="amostra" aria-hidden="true" style={{ "--cor-clara": cores[i % cores.length], "--cor-escura": coresEscuro[i % coresEscuro.length] }} />
        {t.tributo} · {brl(t.valor)}
      </li>)}
    </ul>
  </article>;
}

export function Equilibrio({ resultado }) {
  const ref = useGrafico(dadosEquilibrio, resultado);
  return <article className="card">
    <h2>Ponto de equilíbrio entre PF e PJ</h2>
    <p>O gráfico varia a renda e mantém os custos{resultado.fatorR !== null && " e a folha"} informados.</p>
    <div className="chart-panel"><canvas ref={ref} aria-hidden="true" /></div>
    {resultado.equilibrio.faixas.length > 0 ? <>
      <h3>Faixas estimadas em que PJ tem menor carga</h3>
      <ul>{resultado.equilibrio.faixas.map(faixa => <li key={faixa.de}>{brl(faixa.de)} a {brl(faixa.ate)}</li>)}</ul>
    </> : <p>A PJ não apresenta carga menor na faixa simulada.</p>}
  </article>;
}
