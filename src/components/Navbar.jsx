import { NavLink } from "react-router-dom";

export default function Navbar({ theme, toggleTheme }) {
  return <header className="topbar">
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <NavLink className="brand" to="/">NAF Calculadora</NavLink>
    <nav aria-label="Navegação principal">
      <NavLink end to="/">Calculadora</NavLink>
      <NavLink to="/historico">Histórico</NavLink>
      <NavLink to="/faq">FAQ</NavLink>
      <NavLink to="/sobre">Sobre</NavLink>
    </nav>
    <button className="theme" type="button" onClick={toggleTheme}>{theme === "dark" ? "Tema claro" : "Tema escuro"}</button>
  </header>;
}
