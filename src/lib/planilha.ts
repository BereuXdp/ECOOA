import { normalizarTelefone, novoId } from "./formato";
import type { Cliente } from "./tipos";

export type Linha = Record<string, unknown>;
export type Campo = "nome" | "telefone" | "link";

export const CAMPOS: { campo: Campo; rotulo: string; obrigatorio: boolean; palpites: string[] }[] = [
  { campo: "nome", rotulo: "Nome do contato", obrigatorio: true, palpites: ["nome", "cliente", "razao", "razão", "sacado"] },
  { campo: "telefone", rotulo: "Telefone / WhatsApp", obrigatorio: true, palpites: ["whats", "telefone", "celular", "fone", "contato"] },
  { campo: "link", rotulo: "Link (catálogo, pedido…)", obrigatorio: false, palpites: ["link", "url", "site", "catalogo", "catálogo"] },
];

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function adivinharMapa(colunas: string[]): Record<Campo, string> {
  const mapa = {} as Record<Campo, string>;
  const usadas = new Set<string>();
  for (const { campo, palpites } of CAMPOS) {
    const achou = colunas.find((c) => !usadas.has(c) && palpites.some((p) => semAcento(c).includes(semAcento(p))));
    mapa[campo] = achou ?? "";
    if (achou) usadas.add(achou);
  }
  return mapa;
}

export async function lerArquivo(arquivo: File): Promise<Linha[]> {
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith(".csv") || nome.endsWith(".txt")) return lerCSV(await arquivo.text());
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await arquivo.arrayBuffer(), { type: "array", cellDates: true });
  const aba = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json<Linha>(aba, { defval: "", raw: true });
}

export async function lerCSV(texto: string): Promise<Linha[]> {
  const Papa = (await import("papaparse")).default;
  const r = Papa.parse<Linha>(texto.replace(/^﻿/, ""), { header: true, skipEmptyLines: true });
  return r.data;
}

export interface Resultado {
  validos: Cliente[];
  problemas: { linha: number; nome: string; motivo: string }[];
}

export function converter(linhas: Linha[], mapa: Record<Campo, string>): Resultado {
  const validos: Cliente[] = [];
  const problemas: Resultado["problemas"] = [];
  linhas.forEach((l, i) => {
    const pega = (c: Campo) => (mapa[c] ? l[mapa[c]] : "");
    const nome = String(pega("nome") ?? "").trim();
    if (!nome && !pega("telefone")) return; // linha vazia
    const motivos: string[] = [];
    const telefone = normalizarTelefone(String(pega("telefone")));
    if (!telefone) motivos.push("telefone inválido");
    if (!nome) motivos.push("sem nome");
    if (motivos.length) {
      problemas.push({ linha: i + 2, nome: nome || "(sem nome)", motivo: motivos.join(", ") });
      return;
    }
    validos.push({
      id: novoId(),
      nome,
      telefone: telefone!,
      link: String(pega("link") ?? "").trim() || undefined,
    });
  });
  return { validos, problemas };
}

/** Converte link de compartilhamento do Google Sheets para o link de exportação CSV */
export function linkCSVGoogle(url: string): string | null {
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/);
  if (!m) return null;
  const gid = url.match(/[#&?]gid=(\d+)/)?.[1] ?? "0";
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv&gid=${gid}`;
}
