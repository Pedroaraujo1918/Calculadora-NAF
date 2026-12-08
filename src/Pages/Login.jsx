import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { solicitar } from "../lib/api";
import Feedback from "../components/Feedback";

export default function Login() {
  const [status, setStatus] = useState();
  const navigate = useNavigate();

  async function entrar(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ estado: "carregando" });
    try {
      const { token, user } = await solicitar("/api/login", { method: "POST", body });
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      navigate("/");
    } catch (erro) {
      setStatus({ estado: "erro", mensagem: erro.message });
    }
  }

  return <form className="card prose form" onSubmit={entrar}>
    <h1>Entrar</h1>
    <label>E-mail<input name="email" type="email" autoComplete="username" required /></label>
    <label>Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
    <Feedback status={status} />
    <button className="primary" disabled={status?.estado === "carregando"}>Entrar</button>
    <Link to="/cadastro">Criar conta</Link>
  </form>;
}
