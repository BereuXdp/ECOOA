import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Mail, Plus, Smartphone } from "lucide-react";
import { Revelar } from "@/components/Revelar";
import { Logo } from "@/components/Shell";
import { Calendario, CelularQR, Conversa, Escudo, Mascote, PessoaDisparo, Planilha, Resultado } from "@/components/Ilustracoes";
import { MARCA } from "@/lib/marca";

const USOS = ["Cobrança de boleto", "Lembrete de vencimento", "Promoção da semana", "Aviso de mercadoria nova", "Reativar cliente sumido", "Confirmação de pedido"];

const PASSOS = [
  {
    n: "01",
    titulo: "Traga a sua planilha",
    texto: "CSV, Excel ou Google Planilhas. O ECOOA reconhece as colunas sozinho e avisa as linhas com telefone ou data errada.",
    Ilustracao: Planilha,
  },
  {
    n: "02",
    titulo: "Conecte o WhatsApp",
    texto: "Leia o QR code com o celular da empresa, como no WhatsApp Web. As mensagens saem do seu número.",
    Ilustracao: CelularQR,
  },
  {
    n: "03",
    titulo: "Escolha quando enviar",
    texto: "Uma vez, por alguns dias seguidos, a cada 2 ou 3 dias ou toda semana. O ECOOA monta a fila do dia sozinho.",
    Ilustracao: Calendario,
  },
];

const RECURSOS = [
  {
    titulo: "Mensagem com o nome de cada um",
    texto: "Escreva uma vez com {nome}, {valor} e {vencimento}. Cada contato recebe a sua versão.",
    Ilustracao: Conversa,
  },
  {
    titulo: "Um envio por vez, com pausa",
    texto: "Intervalo aleatório entre as mensagens, limite por dia e horário comercial. Feito para proteger o seu número.",
    Ilustracao: Escudo,
  },
  {
    titulo: "Resultado na tela",
    texto: "Quantas saíram, quantas falharam e quantos clientes responderam. Sem planilha paralela.",
    Ilustracao: Resultado,
  },
];

const PERGUNTAS = [
  ["Preciso trocar de número?", "Não. Você conecta o WhatsApp que a empresa já usa, de preferência o WhatsApp Business."],
  [
    "O ECOOA responde os clientes?",
    "Não. Ele só envia. As respostas chegam normalmente no seu celular, e o painel mostra quantos responderam.",
  ],
  [
    "Usa a API oficial do WhatsApp?",
    "Não. A conexão é não oficial, como o WhatsApp Web. Por isso existe risco de bloqueio do número, que o ECOOA reduz com pausas, limite diário e horário de envio. Isso fica claro nos termos antes de conectar.",
  ],
  ["Serve só para cobrança?", "Não. Serve para qualquer mensagem para a sua lista: lembretes, promoções, avisos e reativação de clientes."],
  ["Posso cancelar quando quiser?", "Sim. É mensal, sem fidelidade."],
];

export default function Landing() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-fundo">
      {/* ---------- topo ---------- */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Logo href="/" />
        <nav className="hidden items-center gap-8 text-sm md:flex">
          <a href="#como-funciona" className="hover:text-primaria">Como funciona</a>
          <a href="#recursos" className="hover:text-primaria">Recursos</a>
          <a href="#preco" className="hover:text-primaria">Preço</a>
          <a href="#perguntas" className="hover:text-primaria">Perguntas</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/entrar" className="hidden px-3 py-2 text-sm sm:block">
            Entrar
          </Link>
          <Link href="/entrar?demo" className="btn-escuro">
            Testar agora
          </Link>
        </div>
      </header>

      {/* ---------- hero ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <Revelar>
            <p className="etiqueta">Disparos · WhatsApp · Planilha</p>
          </Revelar>
          <Revelar atraso={80}>
            <h1 className="mt-6 text-[44px] leading-[1.02] font-medium tracking-[-0.045em] sm:text-7xl">
              Fale uma vez.
              <br />
              <span className="text-primaria">Ecoa</span> para todos.
            </h1>
          </Revelar>
          <Revelar atraso={160}>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-suave">
              Cobranças, lembretes e ofertas pelo WhatsApp, direto da sua planilha. Cada cliente recebe a mensagem certa, no dia certo, sem você copiar e colar nada.
            </p>
          </Revelar>
          <Revelar atraso={240}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/entrar?demo" className="btn-primario px-6 py-3.5 text-base">
                Ver o painel funcionando <ArrowRight className="size-4" />
              </Link>
              <a href="#como-funciona" className="btn-secundario px-6 py-3.5 text-base">
                Como funciona
              </a>
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-suave">
              <span className="flex items-center gap-1.5 font-medium text-texto">
                <Smartphone className="size-3.5 text-primaria" /> Envia pelo WhatsApp do seu próprio número
              </span>
              · {MARCA.preco} · sem fidelidade
            </p>
          </Revelar>
        </div>
        <Revelar efeito="zoom" atraso={120}>
          <PessoaDisparo className="mx-auto w-full max-w-[460px]" titulo="Pessoa enviando mensagens pelo celular" />
        </Revelar>
      </section>

      {/* ---------- faixa de usos ---------- */}
      <div className="border-y border-borda py-5" aria-label="Exemplos de uso">
        <div className="flex w-max gap-12 correr">
          {[...USOS, ...USOS].map((u, i) => (
            <span key={i} className="flex items-center gap-12 text-xl font-medium tracking-tight whitespace-nowrap sm:text-2xl">
              {u}
              <span className="size-2 rounded-full bg-primaria" aria-hidden />
            </span>
          ))}
        </div>
      </div>

      {/* ---------- como funciona ---------- */}
      <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-24 sm:px-8">
        <Revelar>
          <p className="etiqueta">Como funciona</p>
          <h2 className="mt-4 max-w-2xl text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">Três passos. Depois, ele trabalha sozinho.</h2>
        </Revelar>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-borda bg-borda md:grid-cols-3">
          {PASSOS.map(({ n, titulo, texto, Ilustracao }, i) => (
            <Revelar key={n} atraso={i * 100} className="bg-fundo">
              <div className="flex h-full flex-col p-7 sm:p-8">
                <span className="font-mono text-sm text-primaria">{n}</span>
                <Ilustracao className="my-8 h-40 w-full" />
                <h3 className="text-xl font-medium tracking-tight">{titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-suave">{texto}</p>
              </div>
            </Revelar>
          ))}
        </div>
      </section>

      {/* ---------- recursos ---------- */}
      <section id="recursos" className="mx-auto max-w-6xl scroll-mt-8 px-5 pb-24 sm:px-8">
        <Revelar>
          <p className="etiqueta">Recursos</p>
          <h2 className="mt-4 max-w-2xl text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">O essencial, bem feito.</h2>
        </Revelar>
        <div className="mt-14 space-y-4">
          {RECURSOS.map(({ titulo, texto, Ilustracao }, i) => (
            <Revelar key={titulo} efeito={i % 2 ? "direita" : "esquerda"}>
              <div className={`grid items-center gap-6 border-t border-borda py-10 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                <Ilustracao className="mx-auto h-48 w-full max-w-sm" />
                <div className="max-w-md">
                  <span className="font-mono text-sm text-primaria">0{i + 1}</span>
                  <h3 className="mt-3 text-3xl leading-tight font-medium tracking-[-0.03em]">{titulo}</h3>
                  <p className="mt-3 leading-relaxed text-suave">{texto}</p>
                </div>
              </div>
            </Revelar>
          ))}
        </div>
      </section>

      {/* ---------- citação com o mascote ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <Revelar efeito="zoom">
          <div className="cartao-escuro grid items-center gap-8 overflow-hidden p-8 sm:p-12 md:grid-cols-[1fr_auto]">
            <div>
              <p className="etiqueta">Feito para quem vende a prazo</p>
              <blockquote className="mt-6 text-3xl leading-tight font-medium tracking-[-0.03em] sm:text-4xl">
                “Antes eu passava a manhã mandando lembrete de boleto um por um. Agora a planilha entra e o ECOOA cuida do resto.”
              </blockquote>
              <p className="mt-6 text-sm text-suave">Confecção de atacado · caso de teste do ECOOA</p>
            </div>
            <div
              className="mx-auto w-56 rounded-3xl bg-[#f5f5f7] p-4 sm:w-64"
              style={{ "--fundo": "#f5f5f7", "--g-azul": "#007aff" } as React.CSSProperties}
            >
              <Mascote className="w-full" titulo="Pessoa andando de patins" />
            </div>
          </div>
        </Revelar>
      </section>

      {/* ---------- preço ---------- */}
      <section id="preco" className="mx-auto max-w-6xl scroll-mt-8 px-5 pb-24 sm:px-8">
        <div className="grid items-end gap-10 md:grid-cols-2">
          <Revelar>
            <p className="etiqueta">Preço</p>
            <h2 className="mt-4 text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">
              Um plano.
              <br />
              Sem surpresa.
            </h2>
            <p className="mt-4 max-w-sm text-suave">Mais barato que uma assinatura de IA, e trabalhando para você todos os dias.</p>
          </Revelar>
          <Revelar efeito="direita" atraso={100}>
            <div className="cartao-escuro p-8">
              <div className="flex items-baseline justify-between">
                <p className="text-lg font-medium">Plano {MARCA.plano}</p>
                <p className="etiqueta">Mensal</p>
              </div>
              <p className="mt-6 text-6xl font-medium tracking-[-0.045em]">
                {MARCA.preco.replace("/mês", "")}
                <span className="text-xl text-suave">/mês</span>
              </p>
              <ul className="mt-8 space-y-3 text-sm">
                {[
                  "Importação por CSV, Excel ou Google Planilhas",
                  "Mensagens personalizadas por situação",
                  "Agendamento com repetição",
                  "Proteção do número: pausa, limite e horário",
                  "Painel com envios, falhas e respostas",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Check className="mt-0.5 size-4 shrink-0 text-primaria" strokeWidth={2.4} />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/entrar?demo" className="btn-primario mt-8 w-full py-3.5">
                Começar agora <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </Revelar>
        </div>
      </section>

      {/* ---------- perguntas ---------- */}
      <section id="perguntas" className="mx-auto max-w-3xl scroll-mt-8 px-5 pb-24 sm:px-8">
        <Revelar>
          <p className="etiqueta text-center">Perguntas</p>
          <h2 className="mt-4 text-center text-4xl font-medium tracking-[-0.035em]">Antes de começar</h2>
        </Revelar>
        <div className="mt-10 border-b border-borda">
          {PERGUNTAS.map(([p, r]) => (
            <details key={p} className="group border-t border-borda">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium tracking-tight [&::-webkit-details-marker]:hidden">
                {p}
                <Plus className="size-5 shrink-0 text-primaria transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="pb-6 leading-relaxed text-suave">{r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- chamada final ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <Revelar>
          <div className="flex flex-col items-center rounded-3xl bg-primaria px-6 py-16 text-center text-white">
            <p className="font-mono text-[11px] tracking-[0.35em] text-white/70 uppercase">Pronto para ecoar?</p>
            <h2 className="mt-5 max-w-2xl text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">A sua planilha já tem tudo. Falta mandar.</h2>
            <Link href="/entrar?demo" className="btn mt-9 bg-white px-6 py-3.5 text-base text-[#1d1d1f] hover:bg-white/90">
              Ver o painel funcionando <ArrowRight className="size-4" />
            </Link>
          </div>
        </Revelar>
      </section>

      {/* ---------- rodapé ---------- */}
      <footer className="rounded-t-[36px] bg-[#1d1d1f] text-[#f5f5f7]">
        <div className="mx-auto max-w-6xl px-5 pt-14 pb-8 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo href="/" claro />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
                Cobranças, lembretes e ofertas pelo WhatsApp da sua empresa, direto da sua planilha.
              </p>
            </div>
            <nav aria-label="Rodapé">
              <p className="font-mono text-[11px] tracking-[0.35em] text-white/40 uppercase">Navegação</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  ["#como-funciona", "Como funciona"],
                  ["#recursos", "Recursos"],
                  ["#preco", "Preço"],
                  ["#perguntas", "Perguntas"],
                  ["/entrar", "Entrar"],
                ].map(([href, r]) => (
                  <li key={href}>
                    <a href={href} className="text-white/75 transition-colors hover:text-white">
                      {r}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="font-mono text-[11px] tracking-[0.35em] text-white/40 uppercase">Contato</p>
              <a href={`mailto:${MARCA.email}`} className="mt-4 flex items-center gap-2 text-sm text-white/75 transition-colors hover:text-white">
                <Mail className="size-4" /> {MARCA.email}
              </a>
              <a href={MARCA.siteEmpresa} target="_blank" rel="noreferrer" className="mt-2.5 flex items-center gap-1.5 text-sm text-white/75 transition-colors hover:text-white">
                devmais.com <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>

          {/* aviso bem claro: as mensagens saem do WhatsApp do cliente */}
          <div className="mt-12 flex flex-col gap-4 rounded-2xl bg-white/[0.06] p-5 sm:flex-row sm:items-center sm:p-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#30d158]/15 text-[#30d158]">
              <Smartphone className="size-5" />
            </span>
            <div>
              <p className="font-medium">As mensagens saem do seu próprio WhatsApp.</p>
              <p className="mt-1 text-sm leading-relaxed text-white/60">
                Você conecta o número da sua empresa lendo um QR code, como no WhatsApp Web. O cliente recebe a mensagem do contato que ele já conhece, e as respostas chegam no seu celular.
              </p>
            </div>
          </div>

          {/* letras miúdas */}
          <div className="mt-10 flex flex-col gap-6 border-t border-white/10 pt-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-2xl text-[11px] leading-relaxed text-white/40">
              O {MARCA.nome} não utiliza a API oficial do WhatsApp Business da Meta e não tem vínculo com a Meta Platforms ou com o WhatsApp. A conexão funciona como o
              WhatsApp Web; por isso existe risco de restrição do número, que o {MARCA.nome} reduz com pausas entre mensagens, limite diário e horário de envio.
              WhatsApp é marca registrada da Meta. Ilustrações:{" "}
              <a href="https://www.opendoodles.com" className="underline hover:text-white/70" target="_blank" rel="noreferrer">
                Open Doodles
              </a>
              , de Pablo Stanley (CC0). © {new Date().getFullYear()} {MARCA.nome}.
            </p>
            <a href={MARCA.siteEmpresa} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-3 opacity-80 transition-opacity hover:opacity-100" aria-label={`Um produto ${MARCA.empresa}`}>
              <span className="font-mono text-[10px] tracking-[0.35em] text-white/50 uppercase">Um produto</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/marca/devmais.svg" alt={MARCA.empresa} className="h-6 w-auto" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
