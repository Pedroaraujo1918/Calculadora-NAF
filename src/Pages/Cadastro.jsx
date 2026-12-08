import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { solicitar } from "../lib/api";
import Feedback from "../components/Feedback";

export default function Cadastro() {
  const [status, setStatus] = useState();
  const navigate = useNavigate();

  async function cadastrar(event) {
    event.preventDefault();
    const { confirmar, ...body } = Object.fromEntries(new FormData(event.currentTarget));
    if (confirmar !== body.senha) {
      setStatus({ estado: "erro", mensagem: "As senhas devem ser iguais." });
      return;
    }
    setStatus({ estado: "carregando" });
    try {
      await solicitar("/api/registro", { method: "POST", body });
      navigate("/login");
    } catch (erro) {
      setStatus({ estado: "erro", mensagem: erro.message });
    }
  }

  return <form className="card prose form" onSubmit={cadastrar}>
    <h1>Criar conta</h1>
    <label>Nome<input name="nome" autoComplete="name" required /></label>
    <label>E-mail<input name="email" type="email" autoComplete="username" required /></label>
    <label>Senha<input name="senha" type="password" autoComplete="new-password" required /></label>
    <label>Confirmar senha<input name="confirmar" type="password" autoComplete="new-password" required /></label>
    <Feedback status={status} />
    <button className="primary" disabled={status?.estado === "carregando"}>Criar conta</button>
    <Link to="/login">Entrar</Link>
  </form>;
}
