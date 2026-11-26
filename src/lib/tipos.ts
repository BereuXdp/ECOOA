/** Situação do boleto, calculada pela data de vencimento */
export type Categoria = "emitido" | "a_vencer" | "inadimplente";
/** Toda mensagem do ECOOA Cobrança é de uma das três situações */
export type TipoMensagem = Categoria;
export type Situacao = Categoria | "pago";

export const CATEGORIAS: Categoria[] = ["emitido", "a_vencer", "inadimplente"];

export const NOME_CATEGORIA: Record<Situacao, string> = {
  emitido: "Boleto emitido",
  a_vencer: "Perto de vencer",
  inadimplente: "Inadimplente",
  pago: "Pago",
};

/** Nome da situação, com folga para dados antigos gravados com outros tipos */
export const nomeCategoria = (t: string) => (t in NOME_CATEGORIA ? NOME_CATEGORIA[t as Situacao] : "Mensagem");

export interface Cliente {
  id: string;
  nome: string;
  telefone: string; // só dígitos, com 55
  valor: number;
  vencimento: string; // AAAA-MM-DD
  link?: string; // link do boleto
  pago: boolean;
}

export type ModoRepeticao = "dias_seguidos" | "a_cada" | "semanal";

export interface Regra {
  ativo: boolean;
  modo: ModoRepeticao;
  dias: number; // dias_seguidos: 1 a 5 / a_cada: 2 ou 3
  diaSemana: number; // 0 = domingo (semanal)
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
}

export interface Envio {
  id: string;
  clienteId: string;
  nome: string;
  telefone: string;
  categoria: Categoria;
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
