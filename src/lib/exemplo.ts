import { hojeISO, novoId, somarDias } from "./formato";
import type { Cliente, Envio } from "./tipos";
import { classificar, montarMensagem } from "./regras";
import { CONFIG_PADRAO } from "./padrao";

// Clientes fictícios de uma confecção de atacado (caso de teste). Datas relativas a hoje.
const BASE: [string, string, number, number][] = [
  ["Maria Aparecida Souza", "85 99812-4410", 1850.0, -12],
  ["Loja Bella Moda", "85 98704-2231", 3240.5, -5],
  ["Joana Ribeiro", "85 99133-0098", 980.0, -2],
  ["Boutique Estilo Seu", "85 98820-7765", 2100.0, -1],
  ["Francisca Lima", "85 99640-1123", 640.0, 0],
  ["Ateliê Rosa Linda", "85 98577-3012", 1475.9, 1],
  ["Patrícia Gomes", "85 99210-5544", 760.0, 2],
  ["Moda Center Lu", "85 98102-8890", 4320.0, 3],
  ["Antônia Ferreira", "85 99901-2234", 530.0, 6],
  ["Vitrine da Cris", "85 98345-6671", 2890.0, 9],
  ["Rosângela Martins", "85 99777-1209", 1120.0, 14],
  ["Kely Confecções", "85 9812-345", 990.0, 20], // telefone com problema, para mostrar a falha
];

export function clientesExemplo(): Cliente[] {
  const hoje = hojeISO();
  const comBoleto: Cliente[] = BASE.map(([nome, tel, valor, d], i) => ({
    id: novoId() + i,
    nome,
    telefone: tel.replace(/\D/g, "").length >= 10 ? "55" + tel.replace(/\D/g, "") : tel.replace(/\D/g, ""),
    valor,
    vencimento: somarDias(hoje, d),
    link: `https://boleto.exemplo.com.br/${(1000 + i * 37).toString(36)}`,
    pago: false,
  }));
  return comBoleto;
}

/** Histórico dos últimos 14 dias, só para o painel não nascer vazio */
export function historicoExemplo(clientes: Cliente[]): Envio[] {
  const envios: Envio[] = [];
  const hoje = new Date();
  for (let d = 14; d >= 1; d--) {
    const dia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - d, 9, 0);
    if (dia.getDay() === 0) continue;
    const qtd = 6 + ((d * 7) % 11);
    for (let i = 0; i < qtd; i++) {
      const c = clientes[(d + i) % clientes.length];
      const iso = hojeISO(dia);
      const sit = classificar(c, CONFIG_PADRAO.diasAntes, iso);
      const cat = sit === "pago" ? "emitido" : sit;
      const modelo = CONFIG_PADRAO.modelos[cat];
      const quando = new Date(dia.getTime() + i * 95_000);
      const falhou = c.telefone.length < 12;
      envios.push({
        id: novoId(),
        clienteId: "exemplo-" + i, // não conta para as regras dos clientes atuais
        nome: c.nome,
        telefone: c.telefone,
        categoria: cat,
        vencimento: c.vencimento,
        texto: montarMensagem(modelo, c, CONFIG_PADRAO.empresa, iso),
        data: quando.toISOString(),
        status: falhou ? "falhou" : "enviada",
        erro: falhou ? "Número inválido" : undefined,
        respondeu: !falhou && (d + i) % 4 === 0,
      });
    }
  }
  return envios.reverse();
}
