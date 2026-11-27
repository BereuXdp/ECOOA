import { Landing, type ConteudoLanding } from "@/components/Landing";
import { Calendario, CelularQR, Desenho, Escudo, Mascote, Planilha, Resultado } from "@/components/Ilustracoes";

type P = { className?: string; titulo?: string };
/** Hero: o passarinho triangular pulando */
const PassaroTriangulo = (p: P) => <Desenho nome="passaro-feliz" {...p} />;
const PassaroCalendario = (p: P) => <Desenho nome="passaro-calendario" {...p} />;

/** Landing do ECOOA Cobrança: lembrete e cobrança de boleto pelo WhatsApp */
const COBRANCA: ConteudoLanding = {
  inicio: "/",
  hero: {
    etiqueta: "Cobrança · Boleto · WhatsApp",
    titulo: (
      <>
        Lembre antes.
        <br />
        <span className="text-primaria">Receba</span> em dia.
      </>
    ),
    texto:
      "O ECOOA avisa quando o boleto sai, lembra antes de vencer e cobra quem atrasou, pelo WhatsApp do seu número. Você só traz a planilha.",
    Ilustracao: PassaroTriangulo,
  },
  usos: ["Boleto emitido", "Vence amanhã", "Vence hoje", "3 dias em atraso", "Segunda via do boleto", "Pagamento confirmado"],
  tituloPassos: "Três passos. Depois, ele cobra sozinho.",
  passos: [
    {
      titulo: "Traga a planilha de boletos",
      texto: "Nome, WhatsApp, valor e vencimento. CSV, Excel ou Google Planilhas. O ECOOA reconhece as colunas e avisa as linhas com erro.",
      Ilustracao: Planilha,
    },
    {
      titulo: "Conecte o WhatsApp",
      texto: "Leia o QR code com o celular da empresa, como no WhatsApp Web. O cliente recebe a cobrança do número que ele já conhece.",
      Ilustracao: CelularQR,
    },
    {
      titulo: "Escolha o ritmo",
      texto: "Um aviso quando o boleto sai, lembrete nos dias antes de vencer e cobrança a cada 2 ou 3 dias depois do vencimento.",
      Ilustracao: Calendario,
    },
  ],
  tituloRecursos: "Cobrança que não esquece ninguém.",
  recursos: [
    {
      titulo: "Situação calculada pela data",
      texto: "Boleto emitido, perto de vencer ou inadimplente: o ECOOA olha o vencimento todo dia e manda a mensagem certa. Inadimplentes vão primeiro.",
      Ilustracao: PassaroCalendario,
    },
    {
      titulo: "Mensagem com valor e prazo",
      texto: "Escreva uma vez com {nome}, {valor}, {vencimento} e {link}. Cada cliente recebe o próprio boleto, com “vence amanhã” ou “3 dias em atraso”.",
      Ilustracao: Mascote,
    },
    {
      titulo: "Pagou, parou",
      texto: "Marque o boleto como pago, ou traga a planilha atualizada, e o cliente para de receber cobrança na hora.",
      Ilustracao: Resultado,
    },
    {
      titulo: "Um envio por vez, com pausa",
      texto: "Intervalo aleatório entre as mensagens, limite por dia e horário comercial. Feito para proteger o seu número.",
      Ilustracao: Escudo,
    },
  ],
  citacao: {
    etiqueta: "Feito para quem vende a prazo",
    frase: "Antes eu passava a manhã mandando lembrete de boleto um por um. Agora a planilha entra e o ECOOA cuida do resto.",
    fonte: "Confecção de atacado · caso de teste do ECOOA",
    Ilustracao: Mascote,
  },
  precoItens: [
    "Importação por CSV, Excel ou Google Planilhas",
    "Boleto emitido, perto de vencer e inadimplente automáticos",
    "Mensagem com valor, vencimento e link do boleto",
    "Proteção do número: pausa, limite e horário",
    "Painel com valor em aberto, envios e respostas",
  ],
  perguntas: [
    ["Preciso trocar de número?", "Não. Você conecta o WhatsApp que a empresa já usa, de preferência o WhatsApp Business."],
    ["O ECOOA emite o boleto?", "Não. Você continua emitindo pelo seu banco ou sistema. O ECOOA usa a planilha com valor, vencimento e link para avisar e cobrar."],
    ["Como ele sabe que o cliente pagou?", "Você marca como pago no painel ou importa a planilha atualizada com a coluna de situação. Quem pagou sai da fila na hora."],
    [
      "Usa a API oficial do WhatsApp?",
      "Não. A conexão é não oficial, como o WhatsApp Web. Por isso existe risco de bloqueio do número, que o ECOOA reduz com pausas, limite diário e horário de envio. Isso fica claro nos termos antes de conectar.",
    ],
    ["Posso cancelar quando quiser?", "Sim. É mensal, sem fidelidade."],
  ],
  chamadaFinal: "Os boletos já estão na planilha. Falta lembrar.",
  rodape: "Lembrete e cobrança de boleto pelo WhatsApp da sua empresa, direto da sua planilha.",
};

export default function Inicio() {
  return <Landing conteudo={COBRANCA} />;
}
