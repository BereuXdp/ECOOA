/** Cobrança automática: a situação vem da data de vencimento do boleto */
export type Categoria = "emitido" | "a_vencer" | "inadimplente";
/** Campanhas: mensagens livres que o usuário cria (ofertas, avisos…) */
export type TipoCampanha = "oferta" | "promocao" | "aviso" | "lembrete" | "reativacao" | "outro";
export type TipoMensagem = Categoria | TipoCampanha;
/** Situação do contato. "contato" = sem boleto na planilha */
export type Situacao = Categoria | "pago" | "contato";

export const CATEGORIAS: Categoria[] = ["emitido", "a_vencer", "inadimplente"];
export const TIPOS_CAMPANHA: TipoCampanha[] = ["oferta", "promocao", "aviso", "lembrete", "reativacao", "outro"];

export const NOME_CATEGORIA: Record<Situacao | TipoCampanha, string> = {
  emitido: "Boleto emitido",
  a_vencer: "Perto de vencer",
  inadimplente: "Inadimplente",
  pago: "Pago",
  contato: "Sem cobrança",
  oferta: "Oferta",
  promocao: "Promoção",
  aviso: "Aviso",
  lembrete: "Lembrete",
  reativacao: "Reativação",
  outro: "Outro",
};

export const ehCobranca = (t: TipoMensagem): t is Categoria => (CATEGORIAS as string[]).includes(t);

export interface Cliente {
  id: string;
  nome: string;
  telefone: string; // só dígitos, com 55
  valor?: number; // opcional: lista de ofertas não precisa ter boleto
  vencimento?: string; // AAAA-MM-DD
  link?: string;
  pago: boolean;
}

export type ModoRepeticao = "dias_seguidos" | "a_cada" | "semanal";

export interface Regra {
  ativo: boolean;
  modo: ModoRepeticao;
  dias: number; // dias_seguidos: 1 a 5 / a_cada: 2 ou 3
  diaSemana: number; // 0 = domingo (semanal)
}

/** Para quem a campanha vai */
export type Publico = "todos" | "em_aberto" | "inadimplentes" | "sem_pendencia";

export const NOME_PUBLICO: Record<Publico, string> = {
  todos: "Todos os contatos",
  em_aberto: "Quem tem boleto em aberto",
  inadimplentes: "Só inadimplentes",
  sem_pendencia: "Quem não tem pendência",
};

export interface Campanha {
  id: string;
  nome: string;
  tipo: TipoCampanha;
  texto: string;
  ativo: boolean;
  publico: Publico;
  regra: Regra; // regra.ativo não é usado aqui (vale `ativo` da campanha)
  inicio: string; // AAAA-MM-DD
  fim?: string; // AAAA-MM-DD, opcional
}

export interface Config {
  empresa: string;
  diasAntes: number; // quantos dias antes do vencimento conta como "perto de vencer"
  intervaloMin: number; // segundos entre mensagens
  intervaloMax: number;
  horaInicio: string; // "08:00"
  horaFim: string;
  soDiasUteis: boolean;
  limiteDiario: number;
  regras: Record<Categoria, Regra>;
  modelos: Record<Categoria, string>;
  campanhas: Campanha[];
}

export interface Envio {
  id: string;
  clienteId: string;
  nome: string;
  telefone: string;
  categoria: TipoMensagem;
  campanhaId?: string;
  vencimento?: string;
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
