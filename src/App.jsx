import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { SimulacaoProvider } from "./context/SimulacaoContext";
import Calculadora from "./Pages/Calculadora";
import Resultado from "./Pages/Resultado";
import Historico from "./Pages/Historico";
import { Faq, Sobre } from "./Pages/Informacoes";
import Login from "./Pages/Login";
import Cadastro from "./Pages/Cadastro";

function NaoEncontrada() {
  return <section className="card"><h1>Página não encontrada</h1><p>Confira o endereço ou volte à calculadora.</p><Link to="/">Ir para a calculadora</Link></section>;
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") === "dark" ? "dark" : "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  return <BrowserRouter>
    <Navbar theme={theme} toggleTheme={() => setTheme(atual => atual === "dark" ? "light" : "dark")} />
    <main id="conteudo" className="container" tabIndex={-1}>
      <SimulacaoProvider>
        <Routes>
          <Route path="/" element={<Calculadora />} />
          <Route path="/comparativo" element={<Resultado />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/calculadora" element={<Navigate replace to="/" />} />
          <Route path="/home" element={<Navigate replace to="/" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/recuperarsenha" element={<Navigate replace to="/login" />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Routes>
      </SimulacaoProvider>
    </main>
  </BrowserRouter>;
}
