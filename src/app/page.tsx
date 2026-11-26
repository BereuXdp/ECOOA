import { Landing, type ConteudoLanding } from "@/components/Landing";
import { Calendario, CelularQR, Conversa, Escudo, Mascote, PessoaDisparo, Planilha, Resultado } from "@/components/Ilustracoes";

/** Landing geral: disparo de mensagens para qualquer finalidade */
const GERAL: ConteudoLanding = {
  inicio: "/",
  hero: {
    etiqueta: "Disparos · WhatsApp · Planilha",
    titulo: (
      <>
        Fale uma vez.
        <br />
        <span className="text-primaria">Ecoa</span> para todos.
      </>
    ),
    texto: "Ofertas, avisos e lembretes pelo WhatsApp, direto da sua planilha. Cada cliente recebe a sua mensagem, no dia certo, sem você copiar e colar nada.",
    Ilustracao: PessoaDisparo,
  },
  usos: ["Promoção da semana", "Aviso de mercadoria nova", "Novidade no catálogo", "Lembrete de evento", "Reativar cliente sumido", "Confirmação de pedido"],
  tituloPassos: "Três passos. Depois, ele trabalha sozinho.",
  passos: [
    {
      titulo: "Traga a sua planilha",
      texto: "CSV, Excel ou Google Planilhas. O ECOOA reconhece as colunas sozinho e avisa as linhas com telefone errado.",
      Ilustracao: Planilha,
    },
    {
      titulo: "Conecte o WhatsApp",
      texto: "Leia o QR code com o celular da empresa, como no WhatsApp Web. As mensagens saem do seu número.",
      Ilustracao: CelularQR,
    },
    {
      titulo: "Escolha quando enviar",
      texto: "Uma vez, por alguns dias seguidos, a cada 2 ou 3 dias ou toda semana. O ECOOA monta a fila do dia sozinho.",
      Ilustracao: Calendario,
    },
  ],
  tituloRecursos: "O essencial, bem feito.",
  recursos: [
    { titulo: "Mensagem com o nome de cada um", texto: "Escreva uma vez com {nome} e {link}. Cada contato recebe a sua versão.", Ilustracao: Conversa },
    {
      titulo: "Um envio por vez, com pausa",
      texto: "Intervalo aleatório entre as mensagens, limite por dia e horário comercial. Feito para proteger o seu número.",
      Ilustracao: Escudo,
    },
    { titulo: "Resultado na tela", texto: "Quantas saíram, quantas falharam e quantos clientes responderam. Sem planilha paralela.", Ilustracao: Resultado },
  ],
  citacao: {
    etiqueta: "Feito para quem fala com muitos clientes",
    frase: "Antes eu passava a manhã mandando promoção para cliente um por um. Agora a planilha entra e o ECOOA cuida do resto.",
    fonte: "Confecção de atacado · caso de teste do ECOOA",
    Ilustracao: Mascote,
  },
  precoItens: [
    "Importação por CSV, Excel ou Google Planilhas",
    "Mensagens personalizadas com o nome de cada um",
    "Agendamento com repetição",
    "Proteção do número: pausa, limite e horário",
    "Painel com envios, falhas e respostas",
  ],
  perguntas: [
    ["Preciso trocar de número?", "Não. Você conecta o WhatsApp que a empresa já usa, de preferência o WhatsApp Business."],
    ["O ECOOA responde os clientes?", "Não. Ele só envia. As respostas chegam normalmente no seu celular, e o painel mostra quantos responderam."],
    [
      "Usa a API oficial do WhatsApp?",
      "Não. A conexão é não oficial, como o WhatsApp Web. Por isso existe risco de bloqueio do número, que o ECOOA reduz com pausas, limite diário e horário de envio. Isso fica claro nos termos antes de conectar.",
    ],
    ["Que tipo de mensagem posso mandar?", "Qualquer mensagem para a sua lista: ofertas, promoções, avisos, lembretes e reativação de clientes."],
    ["Posso cancelar quando quiser?", "Sim. É mensal, sem fidelidade."],
  ],
  chamadaFinal: "A sua planilha já tem tudo. Falta mandar.",
  rodape: "Ofertas, avisos e lembretes pelo WhatsApp da sua empresa, direto da sua planilha.",
};

export default function Inicio() {
  return <Landing conteudo={GERAL} />;
}
