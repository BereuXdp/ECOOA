import { diasEntre, formatarData, formatarMoeda, hojeISO } from "./formato";
import type { Campanha, Categoria, Cliente, Config, Envio, Publico, Regra, Situacao, TipoMensagem } from "./tipos";

export function classificar(c: Cliente, diasAntes: number, hoje = hojeISO()): Situacao {
  if (c.pago) return "pago";
  if (!c.vencimento) return "contato";
  const faltam = diasEntre(hoje, c.vencimento);
  if (faltam < 0) return "inadimplente";
  if (faltam <= diasAntes) return "a_vencer";
  return "emitido";
}

export const VARIAVEIS = [
  { chave: "primeiro_nome", desc: "Primeiro nome", cobranca: false },
  { chave: "nome", desc: "Nome completo", cobranca: false },
  { chave: "empresa", desc: "Nome da sua empresa", cobranca: false },
  { chave: "valor", desc: "Valor do boleto", cobranca: true },
  { chave: "vencimento", desc: "Data de vencimento", cobranca: true },
  { chave: "prazo", desc: "“vence hoje”, “em 2 dias”…", cobranca: true },
  { chave: "dias_atraso", desc: "Dias em atraso", cobranca: true },
  { chave: "link", desc: "Link da planilha (boleto, catálogo…)", cobranca: false },
];

export function montarMensagem(modelo: string, c: Cliente, empresa: string, hoje = hojeISO()) {
  const faltam = c.vencimento ? diasEntre(hoje, c.vencimento) : 0;
  const prazo = !c.vencimento
    ? ""
    : faltam === 0
      ? "vence hoje"
      : faltam === 1
        ? "vence amanhã"
        : faltam > 1
          ? `vence em ${faltam} dias`
          : `venceu há ${-faltam} dia${faltam === -1 ? "" : "s"}`;
  const v: Record<string, string> = {
    primeiro_nome: c.nome.trim().split(/\s+/)[0] ?? "",
    nome: c.nome,
    valor: c.valor !== undefined ? formatarMoeda(c.valor) : "",
    vencimento: c.vencimento ? formatarData(c.vencimento) : "",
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

export function noPublico(p: Publico, s: Situacao) {
  if (p === "todos") return true;
  if (p === "em_aberto") return s === "emitido" || s === "a_vencer" || s === "inadimplente";
  if (p === "inadimplentes") return s === "inadimplente";
  return s === "pago" || s === "contato";
}

export interface ItemFila {
  cliente: Cliente;
  categoria: TipoMensagem;
  campanha?: Campanha;
  texto: string;
}

/**
 * Monta a fila de hoje:
 * 1) cobrança automática (inadimplentes primeiro);
 * 2) campanhas ativas.
 * Cada contato recebe no máximo UMA mensagem por dia (proteção do número).
 */
export function montarFila(clientes: Cliente[], envios: Envio[], cfg: Config, agora = new Date()): ItemFila[] {
  const hoje = hojeISO(agora);
  const dia = agora.getDay();
  const enviadosHoje = envios.filter((e) => e.data.slice(0, 10) === hoje);
  const jaRecebeuHoje = new Set(enviadosHoje.map((e) => e.telefone));
  const naFila = new Set<string>();
  const cobranca: ItemFila[] = [];
  const campanhas: ItemFila[] = [];

  for (const c of clientes) {
    const sit = classificar(c, cfg.diasAntes, hoje);
    if (sit === "pago" || sit === "contato") continue;
    const regra = cfg.regras[sit];
    if (!regra.ativo || jaRecebeuHoje.has(c.telefone)) continue;
    const anteriores = envios.filter((e) => e.clienteId === c.id && e.categoria === sit && e.vencimento === c.vencimento && e.status === "enviada");
    if (!estaNoDia(regra, anteriores, hoje, dia)) continue;
    cobranca.push({ cliente: c, categoria: sit, texto: montarMensagem(cfg.modelos[sit], c, cfg.empresa, hoje) });
  }
  const ordem: Record<Categoria, number> = { inadimplente: 0, a_vencer: 1, emitido: 2 };
  cobranca.sort((a, b) => ordem[a.categoria as Categoria] - ordem[b.categoria as Categoria]);
  cobranca.forEach((i) => naFila.add(i.cliente.telefone));

  for (const camp of cfg.campanhas ?? []) {
    if (!camp.ativo || camp.inicio > hoje || (camp.fim && camp.fim < hoje)) continue;
    for (const c of clientes) {
      if (naFila.has(c.telefone) || jaRecebeuHoje.has(c.telefone)) continue;
      if (!noPublico(camp.publico, classificar(c, cfg.diasAntes, hoje))) continue;
      const anteriores = envios.filter((e) => e.campanhaId === camp.id && e.telefone === c.telefone && e.status === "enviada");
      if (!estaNoDia(camp.regra, anteriores, hoje, dia)) continue;
      campanhas.push({ cliente: c, categoria: camp.tipo, campanha: camp, texto: montarMensagem(camp.texto, c, cfg.empresa, hoje) });
      naFila.add(c.telefone);
    }
  }

  return [...cobranca, ...campanhas].slice(0, Math.max(0, cfg.limiteDiario - enviadosHoje.length));
}

export function foraDoHorario(cfg: Config, agora = new Date()): string | null {
  const dia = agora.getDay();
  if (cfg.soDiasUteis && (dia === 0 || dia === 6)) return "Hoje não é dia útil";
  const hm = agora.toTimeString().slice(0, 5);
  if (hm < cfg.horaInicio || hm >= cfg.horaFim) return `Fora da janela de envio (${cfg.horaInicio} às ${cfg.horaFim})`;
  return null;
}
