import { diasEntre, formatarData, formatarMoeda, hojeISO } from "./formato";
import type { Categoria, Cliente, Config, Envio, Regra, Situacao } from "./tipos";

export function classificar(c: Cliente, diasAntes: number, hoje = hojeISO()): Situacao {
  if (c.pago) return "pago";
  const faltam = diasEntre(hoje, c.vencimento);
  if (faltam < 0) return "inadimplente";
  if (faltam <= diasAntes) return "a_vencer";
  return "emitido";
}

export const VARIAVEIS = [
  { chave: "primeiro_nome", desc: "Primeiro nome" },
  { chave: "nome", desc: "Nome completo" },
  { chave: "empresa", desc: "Nome da sua empresa" },
  { chave: "valor", desc: "Valor do boleto" },
  { chave: "vencimento", desc: "Data de vencimento" },
  { chave: "prazo", desc: "“vence hoje”, “em 2 dias”…" },
  { chave: "dias_atraso", desc: "Dias em atraso" },
  { chave: "link", desc: "Link do boleto" },
];

export function montarMensagem(modelo: string, c: Cliente, empresa: string, hoje = hojeISO()) {
  const faltam = diasEntre(hoje, c.vencimento);
  const prazo =
    faltam === 0 ? "vence hoje" : faltam === 1 ? "vence amanhã" : faltam > 1 ? `vence em ${faltam} dias` : `venceu há ${-faltam} dia${faltam === -1 ? "" : "s"}`;
  const v: Record<string, string> = {
    primeiro_nome: c.nome.trim().split(/\s+/)[0] ?? "",
    nome: c.nome,
    valor: formatarMoeda(c.valor),
    vencimento: formatarData(c.vencimento),
    prazo,
    dias_atraso: String(Math.max(0, -faltam)),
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

/** Decide se a mensagem sai hoje, olhando os envios anteriores do mesmo ciclo */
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
  categoria: Categoria;
  texto: string;
}

/**
 * Monta a fila de hoje: inadimplentes primeiro, depois quem está perto de vencer, depois boleto emitido.
 * Cada contato recebe no máximo UMA mensagem por dia (proteção do número).
 */
export function montarFila(clientes: Cliente[], envios: Envio[], cfg: Config, agora = new Date()): ItemFila[] {
  const hoje = hojeISO(agora);
  const dia = agora.getDay();
  const enviadosHoje = envios.filter((e) => e.data.slice(0, 10) === hoje);
  const jaRecebeuHoje = new Set(enviadosHoje.map((e) => e.telefone));
  const naFila = new Set<string>();
  const fila: ItemFila[] = [];

  for (const c of clientes) {
    const sit = classificar(c, cfg.diasAntes, hoje);
    if (sit === "pago") continue;
    const regra = cfg.regras[sit];
    if (!regra.ativo || jaRecebeuHoje.has(c.telefone) || naFila.has(c.telefone)) continue;
    const anteriores = envios.filter((e) => e.clienteId === c.id && e.categoria === sit && e.vencimento === c.vencimento && e.status === "enviada");
    if (!estaNoDia(regra, anteriores, hoje, dia)) continue;
    fila.push({ cliente: c, categoria: sit, texto: montarMensagem(cfg.modelos[sit], c, cfg.empresa, hoje) });
    naFila.add(c.telefone);
  }
  const ordem: Record<Categoria, number> = { inadimplente: 0, a_vencer: 1, emitido: 2 };
  fila.sort((a, b) => ordem[a.categoria] - ordem[b.categoria]);

  return fila.slice(0, Math.max(0, cfg.limiteDiario - enviadosHoje.length));
}

export function foraDoHorario(cfg: Config, agora = new Date()): string | null {
  const dia = agora.getDay();
  if (cfg.soDiasUteis && (dia === 0 || dia === 6)) return "Hoje não é dia útil";
  const hm = agora.toTimeString().slice(0, 5);
  if (hm < cfg.horaInicio || hm >= cfg.horaFim) return `Fora da janela de envio (${cfg.horaInicio} às ${cfg.horaFim})`;
  return null;
}
