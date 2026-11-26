import type { Campanha, Config, Integracoes, TipoCampanha } from "./tipos";

/** Texto inicial de cada tipo de campanha */
export const MODELO_CAMPANHA: Record<TipoCampanha, { nome: string; texto: string }> = {
  oferta: {
    nome: "Nova oferta",
    texto: "Oi, {primeiro_nome}! 👋\n\nChegou novidade na {empresa} e separamos uma condição especial para você.\n\nDá uma olhada: {link}",
  },
  promocao: {
    nome: "Promoção",
    texto: "{primeiro_nome}, é só até domingo: *promoção* na {empresa}! 🔥\n\nAproveite antes que acabe: {link}",
  },
  aviso: {
    nome: "Aviso",
    texto: "Olá, {primeiro_nome}. Um aviso rápido da {empresa}:\n\n(escreva aqui o aviso)",
  },
  lembrete: {
    nome: "Lembrete",
    texto: "Oi, {primeiro_nome}! Passando para lembrar: (escreva aqui o lembrete).\n\nQualquer dúvida, é só chamar. {empresa}",
  },
  reativacao: {
    nome: "Saudade de você",
    texto: "{primeiro_nome}, faz tempo que você não aparece por aqui! 😊\n\nPreparamos algo especial para a sua volta à {empresa}: {link}",
  },
  outro: {
    nome: "Nova mensagem",
    texto: "Olá, {primeiro_nome}! ",
  },
};

export function novaCampanha(tipo: TipoCampanha, id: string, hoje: string): Campanha {
  return {
    id,
    tipo,
    nome: MODELO_CAMPANHA[tipo].nome,
    texto: MODELO_CAMPANHA[tipo].texto,
    ativo: false, // começa pausada; o usuário revisa e liga
    regra: { ativo: true, modo: "dias_seguidos", dias: 1, diaSemana: 1 },
    inicio: hoje,
  };
}

export const INTEGRACOES_PADRAO: Integracoes = {
  evolution: { url: "", apiKey: "", instancia: "" },
  webhook: { url: "", eventos: { enviada: true, falhou: true, respondeu: true } },
  chaveApi: null,
};

export const CONFIG_PADRAO: Config = {
  empresa: "Confecção da Flávia",
  intervaloMin: 40,
  intervaloMax: 90,
  horaInicio: "08:00",
  horaFim: "18:00",
  soDiasUteis: true,
  limiteDiario: 150,
  campanhas: [],
};
