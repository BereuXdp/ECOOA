import { MARCA } from "@/lib/marca";

/**
 * /llms.txt: resumo do ECOOA em Markdown para ferramentas de IA (ChatGPT, Claude, Perplexity…).
 * Mesmo formato do llms.txt do site da Dev+.
 */
export const dynamic = "force-static";

export function GET() {
  const texto = `# ${MARCA.nome}

> O ${MARCA.nome} é uma plataforma para disparar mensagens pelo WhatsApp a partir de uma planilha: cobranças de boleto, lembretes de vencimento, ofertas, promoções, avisos e reativação de clientes. As mensagens saem do WhatsApp da própria empresa.

O ${MARCA.nome} é feito para pequenos e médios negócios que vendem a prazo ou falam com muitos clientes, como confecções e lojas de atacado. A empresa importa a lista de contatos, conecta o seu número de WhatsApp lendo um QR code e escolhe quando cada mensagem sai. O sistema monta a fila do dia sozinho e envia uma mensagem por vez, com pausas.

## Como funciona

1. Importação da planilha: CSV, Excel ou Google Planilhas. Só nome e telefone são obrigatórios; valor e vencimento do boleto ativam a cobrança automática.
2. Conexão do WhatsApp: a empresa lê um QR code com o celular, como no WhatsApp Web. As mensagens saem do número dela.
3. Agendamento: uma vez, de 1 a 5 dias seguidos, a cada 2 ou 3 dias ou toda semana.

## Recursos

- Cobrança automática: separa boleto emitido, perto de vencer e inadimplente pela data de vencimento
- Campanhas: oferta, promoção, aviso, lembrete e reativação de cliente, para todos os contatos ou para uma parte da lista
- Mensagens personalizadas com variáveis como {nome}, {valor}, {vencimento} e {link}
- Proteção do número: um envio por vez, pausa aleatória entre mensagens, limite diário e horário comercial
- Painel com mensagens enviadas, falhas e quantos clientes responderam
- Integrações: Evolution API, webhook e API própria

## Importante

- O ${MARCA.nome} usa o WhatsApp do próprio cliente (o número da empresa).
- O ${MARCA.nome} não utiliza a API oficial do WhatsApp Business da Meta e não tem vínculo com a Meta. A conexão funciona como o WhatsApp Web, por isso existe risco de restrição do número, que o sistema reduz com pausas, limite diário e horário de envio.
- O sistema só envia mensagens; as respostas chegam normalmente no celular da empresa.

## Preço

- Plano ${MARCA.plano}: ${MARCA.preco}, sem fidelidade

## Páginas

- [Página inicial](${MARCA.site}/): apresentação, como funciona, recursos, preço e perguntas frequentes

## Quem faz

O ${MARCA.nome} é um produto da [${MARCA.empresa}](${MARCA.siteEmpresa}), que desenvolve plataformas SaaS, sistemas web, dashboards, integrações e automações.

## Contato

- Site: ${MARCA.site}
- E-mail: ${MARCA.email}
`;
  return new Response(texto, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
