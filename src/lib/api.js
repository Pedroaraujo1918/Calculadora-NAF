const key = "naf-client-id";

function cliente() {
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export async function solicitar(path, options = {}) {
  const { method = "GET", body, signal } = options;
  const response = await fetch(path, {
    method, signal,
    headers: {
      "x-client-id": cliente(),
      ...(body === undefined ? {} : { "Content-Type": "application/json" })
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (response.status === 204) return null;
  const dados = await response.json().catch(() => null);
  if (!response.ok || dados === null) throw new Error(dados?.message || "Não foi possível concluir a operação.");
  return dados;
}
