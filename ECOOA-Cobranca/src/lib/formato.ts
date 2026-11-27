const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatarMoeda = (v: number) => moeda.format(v || 0);

export function hojeISO(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function somarDias(iso: string, dias: number) {
  const [a, m, d] = iso.split("-").map(Number);
  return hojeISO(new Date(a, m - 1, d + dias));
}

/** Diferença em dias (b - a), datas AAAA-MM-DD */
export function diasEntre(a: string, b: string) {
  const [a1, m1, d1] = a.split("-").map(Number);
  const [a2, m2, d2] = b.split("-").map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86400000);
}

export function formatarData(iso: string) {
  if (!iso) return "-";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function formatarHora(isoCompleto: string) {
  return new Date(isoCompleto).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function formatarDataHora(isoCompleto: string) {
  const d = new Date(isoCompleto);
  return `${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} ${formatarHora(isoCompleto)}`;
}

/** Normaliza telefone brasileiro para 55DDDNUMERO. Retorna null se inválido. */
export function normalizarTelefone(bruto: string): string | null {
  let d = String(bruto ?? "").replace(/\D/g, "");
  if (d.startsWith("0")) d = d.replace(/^0+/, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  if (!d.startsWith("55") || (d.length !== 12 && d.length !== 13)) return null;
  return d;
}

export function formatarTelefone(d: string) {
  const m = d.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : d;
}

/** Aceita 1234.56, "R$ 1.234,56", "1234,56" */
export function lerValor(bruto: unknown): number | null {
  if (typeof bruto === "number") return isFinite(bruto) ? bruto : null;
  let s = String(bruto ?? "").replace(/[^\d,.-]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return isFinite(n) ? n : null;
}

/** Aceita DD/MM/AAAA, DD/MM/AA, AAAA-MM-DD e número de série do Excel */
export function lerData(bruto: unknown): string | null {
  if (bruto instanceof Date && !isNaN(bruto.getTime())) return hojeISO(bruto);
  if (typeof bruto === "number" && bruto > 20000 && bruto < 80000) {
    return hojeISO(new Date(Date.UTC(1899, 11, 30) + bruto * 86400000 + 43200000));
  }
  const s = String(bruto ?? "").trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return valida(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (m) {
    const ano = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return valida(ano, +m[2], +m[1]);
  }
  return null;
}

function valida(a: number, m: number, d: number) {
  const dt = new Date(a, m - 1, d);
  if (dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return hojeISO(dt);
}

export const novoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
