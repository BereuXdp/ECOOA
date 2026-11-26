import { diasEntre, hojeISO } from "./formato";
import type { Campanha, Cliente, Config, Envio, Regra, TipoMensagem } from "./tipos";

export const VARIAVEIS = [
  { chave: "primeiro_nome", desc: "Primeiro nome" },
  { chave: "nome", desc: "Nome completo" },
  { chave: "empresa", desc: "Nome da sua empresa" },
  { chave: "link", desc: "Link da planilha (catálogo, pedido…)" },
];

export function montarMensagem(modelo: string, c: Cliente, empresa: string) {
  const v: Record<string, string> = {
    primeiro_nome: c.nome.trim().split(/\s+/)[0] ?? "",
    nome: c.nome,
    link: c.link || "",
    empresa,
  };
  return modelo.replace(/\{(\w+)\}/g, (t, k) => (k in v ? v[k] : t));
}

export function descreverRegra(r: Regra, ignorarAtivo = false) {
  if (!ignorarAtivo && !r.ativo) return "Desligado";
  if (r.modo === "dias_seguidos") return r.dias === 1 ? "Uma vez" : `${r.dias} dias seguidos`;
  if (r.modo === "a_cada") return `A cada ${r.dias} dias`;
  const dias = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  return `Toda ${dias[r.diaSemana]}`;
}

/** Decide se a mensagem sai hoje, olhando os envios anteriores da mesma campanha */
function estaNoDia(r: Regra, anteriores: Envio[], hoje: string, diaSemanaHoje: number) {
  const dias = [...new Set(anteriores.map((e) => e.data.slice(0, 10)))].sort();
  if (dias.includes(hoje)) return false;
  const ultimo = dias[dias.length - 1];
  if (r.modo === "dias_seguidos") return dias.length < r.dias;
  if (r.modo === "a_cada") return !ultimo || diasEntre(ultimo, hoje) >= r.dias;
  return diaSemanaHoje === r.diaSemana;
}

export interface ItemFila {
  cliente: Cliente;
  categoria: TipoMensagem;
  campanha?: Campanha;
  texto: string;
}

/**
 * Monta a fila de hoje com as campanhas ativas, na ordem em que aparecem.
 * Cada contato recebe no máximo UMA mensagem por dia (proteção do número).
 */
export function montarFila(clientes: Cliente[], envios: Envio[], cfg: Config, agora = new Date()): ItemFila[] {
  const hoje = hojeISO(agora);
  const dia = agora.getDay();
  const enviadosHoje = envios.filter((e) => e.data.slice(0, 10) === hoje);
  const jaRecebeuHoje = new Set(enviadosHoje.map((e) => e.telefone));
  const naFila = new Set<string>();
  const fila: ItemFila[] = [];

  for (const camp of cfg.campanhas ?? []) {
    if (!camp.ativo || camp.inicio > hoje || (camp.fim && camp.fim < hoje)) continue;
    for (const c of clientes) {
      if (naFila.has(c.telefone) || jaRecebeuHoje.has(c.telefone)) continue;
      const anteriores = envios.filter((e) => e.campanhaId === camp.id && e.telefone === c.telefone && e.status === "enviada");
      if (!estaNoDia(camp.regra, anteriores, hoje, dia)) continue;
      fila.push({ cliente: c, categoria: camp.tipo, campanha: camp, texto: montarMensagem(camp.texto, c, cfg.empresa) });
      naFila.add(c.telefone);
    }
  }

  return fila.slice(0, Math.max(0, cfg.limiteDiario - enviadosHoje.length));
}

export function foraDoHorario(cfg: Config, agora = new Date()): string | null {
  const dia = agora.getDay();
  if (cfg.soDiasUteis && (dia === 0 || dia === 6)) return "Hoje não é dia útil";
  const hm = agora.toTimeString().slice(0, 5);
  if (hm < cfg.horaInicio || hm >= cfg.horaFim) return `Fora da janela de envio (${cfg.horaInicio} às ${cfg.horaFim})`;
  return null;
}
