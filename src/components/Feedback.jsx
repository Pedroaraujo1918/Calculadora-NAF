export default function Feedback({ status, carregando = "Carregando…" }) {
  if (status?.estado === "erro") return <p className="error" role="alert">{status.mensagem}</p>;
  if (status?.estado === "carregando") return <p role="status">{carregando}</p>;
  if (status?.mensagem) return <p role="status">{status.mensagem}</p>;
  return null;
}
