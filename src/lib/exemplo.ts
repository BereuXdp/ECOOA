import { hojeISO, novoId } from "./formato";
import type { Campanha, Cliente, Envio, TipoCampanha } from "./tipos";
import { montarMensagem } from "./regras";
import { CONFIG_PADRAO, MODELO_CAMPANHA } from "./padrao";

/** Campanhas de exemplo de uma confecção de atacado */
export function campanhasExemplo(): Campanha[] {
  const hoje = hojeISO();
  return [
    {
      id: "exemplo-colecao-verao",
      nome: "Coleção de verão",
      tipo: "oferta",
      texto:
        "Oi, {primeiro_nome}! ☀️ A coleção de verão da {empresa} chegou.\n\nPara clientes de atacado, *10% de desconto* nos pedidos desta semana. Veja as peças: {link}",
      ativo: true,
      regra: { ativo: true, modo: "dias_seguidos", dias: 1, diaSemana: 1 },
      inicio: hoje,
    },
    {
      id: "exemplo-sabado",
      nome: "Promoção de sábado",
      tipo: "promocao",
      texto: "{primeiro_nome}, amanhã tem *promoção de sábado* na {empresa}! 🔥\n\nPeças selecionadas com até 30% off. Separe seu pedido: {link}",
      ativo: true,
      regra: { ativo: true, modo: "semanal", dias: 1, diaSemana: 5 },
      inicio: hoje,
    },
    {
      id: "exemplo-saudade",
      nome: "Saudade de você",
      tipo: "reativacao",
      texto: MODELO_CAMPANHA.reativacao.texto,
      ativo: false,
      regra: { ativo: true, modo: "a_cada", dias: 3, diaSemana: 1 },
      inicio: hoje,
    },
  ];
}

// Contatos fictícios de uma confecção de atacado (caso de teste)
const BASE: [string, string][] = [
  ["Maria Aparecida Souza", "85 99812-4410"],
  ["Loja Bella Moda", "85 98704-2231"],
  ["Joana Ribeiro", "85 99133-0098"],
  ["Boutique Estilo Seu", "85 98820-7765"],
  ["Francisca Lima", "85 99640-1123"],
  ["Ateliê Rosa Linda", "85 98577-3012"],
  ["Patrícia Gomes", "85 99210-5544"],
  ["Moda Center Lu", "85 98102-8890"],
  ["Antônia Ferreira", "85 99901-2234"],
  ["Vitrine da Cris", "85 98345-6671"],
  ["Rosângela Martins", "85 99777-1209"],
  ["Larissa Duarte", "85 99456-7812"],
  ["Bazar da Neide", "85 98611-2044"],
  ["Camila Freitas", "85 99300-5567"],
  ["Kely Confecções", "85 9812-345"], // telefone com problema, para mostrar a falha
];

export function clientesExemplo(): Cliente[] {
  return BASE.map(([nome, tel], i) => {
    const digitos = tel.replace(/\D/g, "");
    return {
      id: novoId() + i,
      nome,
      telefone: digitos.length >= 10 ? "55" + digitos : digitos,
      link: "https://catalogo.exemplo.com.br/verao",
    };
  });
}

/** Histórico dos últimos 14 dias, só para o painel não nascer vazio */
export function historicoExemplo(clientes: Cliente[]): Envio[] {
  const envios: Envio[] = [];
  const hoje = new Date();
  const tipos: TipoCampanha[] = ["oferta", "promocao", "aviso", "lembrete", "reativacao"];
  for (let d = 14; d >= 1; d--) {
    const dia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - d, 9, 0);
    if (dia.getDay() === 0) continue;
    const qtd = 6 + ((d * 7) % 11);
    const tipo = tipos[d % tipos.length];
    for (let i = 0; i < qtd; i++) {
      const c = clientes[(d + i) % clientes.length];
      const quando = new Date(dia.getTime() + i * 95_000);
      const falhou = c.telefone.length < 12;
      envios.push({
        id: novoId(),
        clienteId: "exemplo-" + i, // não conta para as regras dos contatos atuais
        nome: c.nome,
        telefone: c.telefone,
        categoria: tipo,
        campanhaId: "exemplo-antiga-" + tipo,
        texto: montarMensagem(MODELO_CAMPANHA[tipo].texto, c, CONFIG_PADRAO.empresa),
        data: quando.toISOString(),
        status: falhou ? "falhou" : "enviada",
        erro: falhou ? "Número inválido" : undefined,
        respondeu: !falhou && (d + i) % 4 === 0,
      });
    }
  }
  return envios.reverse();
}
