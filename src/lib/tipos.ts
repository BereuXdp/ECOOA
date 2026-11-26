/** Tipos de mensagem (campanha) que o usuário cria: ofertas, avisos, lembretes… */
export type TipoCampanha = "oferta" | "promocao" | "aviso" | "lembrete" | "reativacao" | "outro";
export type TipoMensagem = TipoCampanha;

export const TIPOS_CAMPANHA: TipoCampanha[] = ["oferta", "promocao", "aviso", "lembrete", "reativacao", "outro"];

export const NOME_TIPO: Record<TipoCampanha, string> = {
  oferta: "Oferta",
  promocao: "Promoção",
  aviso: "Aviso",
  lembrete: "Lembrete",
  reativacao: "Reativação",
  outro: "Outro",
};

/** Nome do tipo, com folga para envios antigos gravados com tipos que não existem mais */
export const nomeTipo = (t: string) => (t in NOME_TIPO ? NOME_TIPO[t as TipoCampanha] : "Mensagem");

export interface Cliente {
  id: string;
  nome: string;
  telefone: string; // só dígitos, com 55
  link?: string; // link próprio do contato (catálogo, pedido…), usado em {link}
}

export type ModoRepeticao = "dias_seguidos" | "a_cada" | "semanal";

export interface Regra {
  ativo: boolean;
  modo: ModoRepeticao;
  dias: number; // dias_seguidos: 1 a 5 / a_cada: 2 ou 3
  diaSemana: number; // 0 = domingo (semanal)
}

export interface Campanha {
  id: string;
  nome: string;
  tipo: TipoCampanha;
  texto: string;
  ativo: boolean;
  regra: Regra; // regra.ativo não é usado aqui (vale `ativo` da campanha)
  inicio: string; // AAAA-MM-DD
  fim?: string; // AAAA-MM-DD, opcional
}

export interface Config {
  empresa: string;
  intervaloMin: number; // segundos entre mensagens
  intervaloMax: number;
  horaInicio: string; // "08:00"
  horaFim: string;
  soDiasUteis: boolean;
  limiteDiario: number;
  campanhas: Campanha[];
}

export interface Envio {
  id: string;
  clienteId: string;
  nome: string;
  telefone: string;
  categoria: TipoMensagem;
  campanhaId?: string;
  texto: string;
  data: string; // ISO
  status: "enviada" | "falhou";
  erro?: string;
  respondeu: boolean;
}

export interface Conexao {
  status: "desconectado" | "aguardando" | "conectado";
  numero?: string;
  desde?: string;
  termosAceitos: boolean;
}

export interface Usuario {
  nome: string;
  email: string;
  telefone?: string;
  cargo?: string;
  foto?: string; // data URL, já reduzida
  criadoEm: string;
}

export interface Integracoes {
  evolution: { url: string; apiKey: string; instancia: string; status?: "ok" | "erro"; mensagem?: string; testadoEm?: string };
  webhook: { url: string; eventos: { enviada: boolean; falhou: boolean; respondeu: boolean } };
  chaveApi: string | null;
}
