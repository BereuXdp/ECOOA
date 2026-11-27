import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Mail, Plus, Smartphone } from "lucide-react";
import { Revelar } from "@/components/Revelar";
import { Logo } from "@/components/Shell";
import { MenuSolucoes } from "@/components/MenuSolucoes";
import { MARCA } from "@/lib/marca";

type Desenho = (p: { className?: string; titulo?: string }) => React.ReactNode;

/**
 * Textos de uma landing. O layout é o mesmo para todas:
 * neste projeto, a do ECOOA Cobrança; no projeto ECOOA, a geral (/) e a de campanhas (/campanhas).
 */
export interface ConteudoLanding {
  /** para onde a logo leva (a própria página) */
  inicio: string;
  hero: { etiqueta: string; titulo: React.ReactNode; texto: string; Ilustracao: Desenho };
  /** faixa que corre embaixo do topo */
  usos: string[];
  tituloPassos: string;
  passos: { titulo: string; texto: string; Ilustracao: Desenho }[];
  tituloRecursos: string;
  recursos: { titulo: string; texto: string; Ilustracao: Desenho }[];
  citacao: { etiqueta: string; frase: string; fonte: string; Ilustracao: Desenho };
  precoItens: string[];
  perguntas: [string, string][];
  chamadaFinal: string;
  rodape: string;
}

export function Landing({ conteudo: c }: { conteudo: ConteudoLanding }) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-fundo">
      {/* ---------- topo ---------- */}
      {/* z-40: o menu "Produtos" abre por cima do resto da página */}
      <header className="relative z-40 mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-6 sm:px-8">
        <Logo href={c.inicio} />
        <nav className="flex items-center gap-8 text-sm" aria-label="Principal">
          <MenuSolucoes />
          <a href="#como-funciona" className="hidden hover:text-primaria lg:block">Como funciona</a>
          <a href="#recursos" className="hidden hover:text-primaria md:block">Recursos</a>
          <a href="#preco" className="hidden hover:text-primaria md:block">Preço</a>
          <a href="#perguntas" className="hidden hover:text-primaria lg:block">Perguntas</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/entrar" className="hidden px-3 py-2 text-sm sm:block">
            Entrar
          </Link>
          <Link href="/entrar?demo" className="btn-escuro whitespace-nowrap">
            Testar<span className="hidden sm:inline"> agora</span>
          </Link>
        </div>
      </header>

      {/* ---------- hero ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <Revelar>
            <p className="etiqueta">{c.hero.etiqueta}</p>
          </Revelar>
          <Revelar atraso={80}>
            <h1 className="mt-6 text-[44px] leading-[1.02] font-medium tracking-[-0.045em] sm:text-7xl">
              {c.hero.titulo}
            </h1>
          </Revelar>
          <Revelar atraso={160}>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-suave">
              {c.hero.texto}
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
          <c.hero.Ilustracao className="mx-auto w-full max-w-[360px]" titulo="Passarinho do ECOOA" />
        </Revelar>
      </section>

      {/* ---------- faixa de usos ---------- */}
      <div className="border-y border-borda py-5" aria-label="Exemplos de uso">
        <div className="flex w-max gap-12 correr">
          {[...c.usos, ...c.usos].map((u, i) => (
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
          <h2 className="mt-4 max-w-2xl text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">{c.tituloPassos}</h2>
        </Revelar>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-borda bg-borda md:grid-cols-3">
          {c.passos.map(({ titulo, texto, Ilustracao }, i) => (
            <Revelar key={titulo} atraso={i * 100} className="bg-fundo">
              <div className="flex h-full flex-col p-7 sm:p-8">
                <span className="font-mono text-sm text-primaria">0{i + 1}</span>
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
          <h2 className="mt-4 max-w-2xl text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">{c.tituloRecursos}</h2>
        </Revelar>
        <div className="mt-14 space-y-4">
          {c.recursos.map(({ titulo, texto, Ilustracao }, i) => (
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
              <p className="etiqueta">{c.citacao.etiqueta}</p>
              <blockquote className="mt-6 text-3xl leading-tight font-medium tracking-[-0.03em] sm:text-4xl">
                “{c.citacao.frase}”
              </blockquote>
              <p className="mt-6 text-sm text-suave">{c.citacao.fonte}</p>
            </div>
            <div
              className="mx-auto w-56 rounded-3xl bg-[#f5f5f7] p-4 sm:w-64"
              style={{ "--fundo": "#f5f5f7", "--g-azul": "#007aff" } as React.CSSProperties}
            >
              <c.citacao.Ilustracao className="w-full" titulo="Passarinho do ECOOA" />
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
                {c.precoItens.map((t) => (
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
          {c.perguntas.map(([p, r]) => (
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
            <h2 className="mt-5 max-w-2xl text-4xl leading-tight font-medium tracking-[-0.035em] sm:text-5xl">{c.chamadaFinal}</h2>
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
              <Logo href={c.inicio} claro />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
                {c.rodape}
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
              WhatsApp é marca registrada da Meta. © {new Date().getFullYear()} {MARCA.nome}.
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
