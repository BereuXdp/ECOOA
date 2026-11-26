import type { Metadata } from "next";
import { Landing, type ConteudoLanding } from "@/components/Landing";
import { Calendario, Caixa, Conversa, Desenho, Escudo, Mascote, Planilha, Resultado } from "@/components/Ilustracoes";
import { MARCA } from "@/lib/marca";

export const metadata: Metadata = {
  title: `${MARCA.nome} Campanhas: promoções e lançamentos pelo seu WhatsApp`,
  description: `Mande promoções, lançamentos e cupons para a sua lista de clientes pelo WhatsApp do seu próprio número, direto da planilha. Cada cliente recebe no privado, com o próprio nome. ${MARCA.preco}.`,
  alternates: { canonical: "/campanhas" },
};

const PassaroFesta = (p: { className?: string; titulo?: string }) => <Desenho nome="passaro-festa-hero" {...p} />;

/** Landing de campanhas: vendas, promoções e propaganda (leva para o mesmo sistema de disparo) */
const CAMPANHAS: ConteudoLanding = {
  inicio: "/campanhas",
  hero: {
    etiqueta: "Campanhas · Vendas · WhatsApp",
    titulo: (
      <>
        Uma oferta.
        <br />
        <span className="text-primaria">Ecoa</span> na lista inteira.
      </>
    ),
    texto:
      "Promoções, lançamentos e cupons no WhatsApp de cada cliente, direto da sua planilha. Cada um recebe no privado, com o próprio nome, sem você copiar e colar nada.",
    Ilustracao: PassaroFesta,
  },
  usos: ["Promoção relâmpago", "Lançamento de coleção", "Cupom de desconto", "Black Friday", "Queima de estoque", "Cliente sumido de volta"],
  tituloPassos: "Da planilha ao WhatsApp em três passos.",
  passos: [
    {
      titulo: "Traga a sua lista",
      texto: "CSV, Excel ou Google Planilhas com nome e WhatsApp. Se tiver o link do catálogo de cada cliente, ele entra na mensagem.",
      Ilustracao: Planilha,
    },
    {
      titulo: "Escreva a oferta",
      texto: "Use o nome do cliente e o link do catálogo. A prévia mostra a mensagem do jeito que ela chega no celular.",
      Ilustracao: Mascote,
    },
    {
      titulo: "Escolha o dia",
      texto: "Hoje, toda sexta antes do fim de semana ou alguns dias seguidos até a promoção acabar. O ECOOA monta a fila sozinho.",
      Ilustracao: Calendario,
    },
  ],
  tituloRecursos: "Feito para vender, sem queimar o seu número.",
  recursos: [
    {
      titulo: "Mensagem que parece conversa",
      texto: "Cada cliente recebe no privado, com o próprio nome. Nada de grupo lotado nem de mensagem genérica.",
      Ilustracao: Conversa,
    },
    {
      titulo: "Campanha com começo e fim",
      texto: "Defina quando a promoção começa e termina. Depois da data, ninguém recebe mais, e você não precisa lembrar de desligar.",
      Ilustracao: Caixa,
    },
    {
      titulo: "Ritmo que protege o número",
      texto: "Uma mensagem por vez, com pausa aleatória, limite por dia e horário comercial. O cliente recebe no máximo uma mensagem por dia.",
      Ilustracao: Escudo,
    },
    {
      titulo: "Veja quem respondeu",
      texto: "Quantas mensagens saíram em cada campanha e quantos clientes responderam. As respostas chegam no seu celular.",
      Ilustracao: Resultado,
    },
  ],
  citacao: {
    etiqueta: "Feito para quem vende pelo WhatsApp",
    frase: "Mandei a coleção nova para a lista inteira numa manhã, e antes do almoço já tinha pedido chegando.",
    fonte: "Confecção de atacado · caso de teste do ECOOA",
    Ilustracao: Mascote,
  },
  precoItens: [
    "Quantas campanhas quiser: ofertas, promoções e lançamentos",
    "Mensagem com o nome de cada cliente e o link do catálogo",
    "Agenda com início, fim e repetição",
    "Proteção do número: pausa, limite e horário",
    "Painel com envios e respostas por campanha",
  ],
  perguntas: [
    ["Preciso trocar de número?", "Não. Você conecta o WhatsApp que a empresa já usa, de preferência o WhatsApp Business."],
    [
      "A mensagem chega para quem não salvou o meu número?",
      "Chega. Cada cliente recebe no privado, como uma conversa normal. Mesmo assim, mande só para quem é seu cliente e aceita receber: é isso que mantém o número seguro.",
    ],
    [
      "Usa a API oficial do WhatsApp?",
      "Não. A conexão é não oficial, como o WhatsApp Web. Por isso existe risco de bloqueio do número, que o ECOOA reduz com pausas, limite diário e horário de envio. Isso fica claro nos termos antes de conectar.",
    ],
    ["O ECOOA responde os clientes?", "Não. Ele só envia. As respostas chegam normalmente no seu celular, e o painel mostra quantos responderam."],
    ["Posso cancelar quando quiser?", "Sim. É mensal, sem fidelidade."],
  ],
  chamadaFinal: "A próxima promoção já pode sair hoje.",
  rodape: "Promoções e lançamentos pelo WhatsApp da sua empresa, direto da sua planilha.",
};

export default function LandingCampanhas() {
  return <Landing conteudo={CAMPANHAS} />;
}
