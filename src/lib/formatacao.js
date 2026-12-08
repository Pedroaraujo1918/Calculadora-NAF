const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const percentual = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 4 });
const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Fortaleza" });
const dataIsoLocal = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "America/Fortaleza" });

export const brl = valor => moeda.format(valor);
export const pct = valor => percentual.format(valor);
export const data = valor => dataHora.format(new Date(valor));
export const dia = valor => dataIsoLocal.format(new Date(valor));

export function baixar(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
