/**
 * Endereços dos produtos ECOOA, para o menu "Soluções" ligar as landings entre si.
 * O ECOOA (disparo e campanhas) e o ECOOA Cobrança são projetos separados.
 * Este arquivo é igual nos dois projetos; só muda PROJETO.
 * Em produção dá para trocar pelos endereços definitivos com NEXT_PUBLIC_URL_ECOOA / NEXT_PUBLIC_URL_COBRANCA.
 */
export type Projeto = "ecooa" | "cobranca";

export const PROJETO: Projeto = "cobranca";

const dev = process.env.NODE_ENV === "development";

export const URL_PROJETO: Record<Projeto, string> = {
  ecooa: process.env.NEXT_PUBLIC_URL_ECOOA ?? (dev ? "http://localhost:3000" : "https://ecooa.devmais.com"),
  cobranca: process.env.NEXT_PUBLIC_URL_COBRANCA ?? (dev ? "http://localhost:3001" : "https://cobranca.ecooa.devmais.com"),
};

/** Link para uma página de um dos projetos: relativo no próprio projeto, completo no outro */
export function linkPara(projeto: Projeto, caminho: string) {
  return projeto === PROJETO ? caminho : URL_PROJETO[projeto] + caminho;
}
