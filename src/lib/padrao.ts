import type { Config, Integracoes } from "./tipos";

export const INTEGRACOES_PADRAO: Integracoes = {
  evolution: { url: "", apiKey: "", instancia: "" },
  webhook: { url: "", eventos: { enviada: true, falhou: true, respondeu: true } },
  chaveApi: null,
};

export const CONFIG_PADRAO: Config = {
  empresa: "Confecção da Flávia",
  diasAntes: 3,
  intervaloMin: 40,
  intervaloMax: 90,
  horaInicio: "08:00",
  horaFim: "18:00",
  soDiasUteis: true,
  limiteDiario: 150,
  regras: {
    emitido: { ativo: true, modo: "dias_seguidos", dias: 1, diaSemana: 1 },
    a_vencer: { ativo: true, modo: "dias_seguidos", dias: 2, diaSemana: 1 },
    inadimplente: { ativo: true, modo: "a_cada", dias: 3, diaSemana: 1 },
  },
  modelos: {
    emitido:
      "Olá, {primeiro_nome}! Aqui é da {empresa} 😊\n\nSeu boleto de *{valor}* com vencimento em *{vencimento}* já está disponível:\n{link}\n\nQualquer dúvida, estamos à disposição.",
    a_vencer:
      "Oi, {primeiro_nome}! Passando para lembrar que o seu boleto de *{valor}* {prazo} ({vencimento}).\n\nSegue o link para pagamento:\n{link}",
    inadimplente:
      "Olá, {primeiro_nome}. Consta em aberto o boleto de *{valor}*, vencido em {vencimento} ({dias_atraso} dias de atraso).\n\nSe já pagou, por favor desconsidere. Para pagar:\n{link}",
  },
};
