"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, Bell, ChevronDown, ChevronLeft, ChevronRight, Pause, Play, Plus, Square } from "lucide-react";
import { Avatar, Selo } from "@/components/ui";
import { Revelar } from "@/components/Revelar";
import { MenuConta } from "@/components/Shell";
import { Caixa, Desenho, Mascote } from "@/components/Ilustracoes";
import { useApp, useMotor } from "@/lib/store";
import { classificar, foraDoHorario, montarFila, noPublico, type ItemFila } from "@/lib/regras";
import { formatarHora, hojeISO, somarDias } from "@/lib/formato";
import { NOME_CATEGORIA, type Campanha, type Envio, type TipoCampanha } from "@/lib/tipos";

/* ---------- utilidades ---------- */

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const dataCurta = (iso: string) => `${+iso.slice(8, 10)} ${MESES[+iso.slice(5, 7) - 1].slice(0, 3)}`;
const reais = (v: number) => "R$ " + Math.round(v).toLocaleString("pt-BR");

interface Totais {
  enviadas: number;
  responderam: number;
  falhas: number;
}
function totais(envios: Envio[], de: string, ate: string): Totais {
  const t = { enviadas: 0, responderam: 0, falhas: 0 };
  for (const e of envios) {
    const d = e.data.slice(0, 10);
    if (d < de || d > ate) continue;
    if (e.status === "falhou") t.falhas++;
    else {
      t.enviadas++;
      if (e.respondeu) t.responderam++;
    }
  }
  return t;
}

/** Ilustração de cada tipo de campanha (Open Doodles recoloridos) */
const DESENHO_TIPO: Record<TipoCampanha, string> = {
  oferta: "unboxing",
  promocao: "jumping",
  aviso: "selfie",
  lembrete: "reading-side",
  reativacao: "loving",
  outro: "chilling",
};

/* ---------- página ---------- */

export default function Painel() {
  const { clientes, envios, config, carregarExemplo } = useApp();

  // link de demonstração: /painel?exemplo carrega os dados fictícios
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("exemplo")) {
      carregarExemplo();
      window.history.replaceState(null, "", "/painel");
    }
  }, [carregarExemplo]);

  const fila = useMemo(() => montarFila(clientes, envios, config), [clientes, envios, config]);

  if (clientes.length === 0 && envios.length === 0) {
    return (
      <>
        <p className="etiqueta">Ecooa · Painel</p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] sm:text-[40px]">Vamos começar</h1>
        <p className="mt-2 max-w-xl text-sm text-suave">Traga a sua planilha de contatos. O ECOOA separa cada um e manda a mensagem certa, no ritmo certo.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Revelar>
            <Link href="/importar" className="cartao-vivo group block h-full p-7">
              <Caixa className="desenho-vivo mx-auto mb-6 h-40" />
              <p className="text-xl font-medium tracking-tight">Importar minha planilha</p>
              <p className="mt-1 text-sm text-suave">CSV, Excel ou link do Google Planilhas.</p>
            </Link>
          </Revelar>
          <Revelar atraso={90}>
            <button onClick={carregarExemplo} className="cartao-vivo group h-full w-full p-7 text-left">
              <Mascote className="desenho-vivo mx-auto mb-6 h-40" />
              <p className="text-xl font-medium tracking-tight">Ver com dados de exemplo</p>
              <p className="mt-1 text-sm text-suave">15 contatos fictícios de uma confecção, com 14 dias de histórico.</p>
            </button>
          </Revelar>
        </div>
      </>
    );
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-10">
        <Campanhas />
        <Estatisticas />
        <UltimosEnvios />
      </div>
      <Revelar efeito="direita" className="xl:sticky xl:top-10 xl:self-start">
        <PainelLateral fila={fila} />
      </Revelar>
    </div>
  );
}

function TituloSecao({ titulo, href, rotulo = "Ver tudo", extra }: { titulo: string; href: string; rotulo?: string; extra?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-[28px] leading-none font-medium tracking-[-0.03em] sm:text-[32px]">{titulo}</h2>
      <div className="flex items-center gap-4">
        {extra}
        <Link href={href} className="group flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
          {rotulo} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

/* ---------- Campanhas (no vídeo: "Projects") ---------- */

interface CartaoCampanha {
  id: string;
  titulo: string;
  etiqueta: string;
  corEtiqueta: string;
  desenho: string;
  cor: string;
  progresso: number;
  legenda: string;
  ativa: boolean;
}

function Campanhas() {
  const { clientes, envios, config } = useApp();

  const cartoes = useMemo<CartaoCampanha[]>(() => {
    const lista: CartaoCampanha[] = [];

    // cobrança automática: quanto dos boletos já está pago
    const comBoleto = clientes.filter((c) => c.vencimento);
    if (comBoleto.length) {
      const pagos = comBoleto.filter((c) => c.pago).length;
      const atrasados = comBoleto.filter((c) => classificar(c, config.diasAntes) === "inadimplente").length;
      lista.push({
        id: "cobranca",
        titulo: "Cobrança automática",
        etiqueta: "Cobrança",
        corEtiqueta: "bg-alerta-clara text-alerta",
        desenho: "reading-side",
        cor: "var(--g-laranja)",
        progresso: pagos / comBoleto.length,
        legenda: `${pagos} de ${comBoleto.length} pagos · ${atrasados} em atraso`,
        ativa: Object.values(config.regras).some((r) => r.ativo),
      });
    }

    // campanhas: quantos do público já receberam
    const ordenadas = [...(config.campanhas ?? [])].sort((a, b) => Number(b.ativo) - Number(a.ativo));
    for (const c of ordenadas) {
      const publico = clientes.filter((x) => noPublico(c.publico, classificar(x, config.diasAntes)));
      const receberam = new Set(envios.filter((e) => e.campanhaId === c.id && e.status === "enviada").map((e) => e.telefone)).size;
      lista.push({
        id: c.id,
        titulo: c.nome,
        etiqueta: NOME_CATEGORIA[c.tipo],
        corEtiqueta: "bg-primaria-clara text-primaria",
        desenho: DESENHO_TIPO[c.tipo],
        cor: "var(--g-azul)",
        progresso: publico.length ? receberam / publico.length : 0,
        legenda: `${receberam} de ${publico.length} contatos receberam`,
        ativa: c.ativo,
      });
    }
    return lista;
  }, [clientes, envios, config]);

  const visiveis = cartoes.slice(0, 2);

  return (
    <section>
      <p className="etiqueta mb-3">Ecooa · Painel</p>
      <TituloSecao titulo="Campanhas" href="/mensagens" rotulo="Ver todas" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visiveis.map((c, i) => (
          <Revelar key={c.id} efeito="zoom" atraso={i * 80}>
            <Link href="/mensagens" className="cartao-vivo group flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <span className={`flex items-center gap-1.5 text-[11px] font-medium ${c.ativa ? "text-sucesso" : "text-suave"}`}>
                  <span className={`size-1.5 rounded-full ${c.ativa ? "bg-[var(--g-verde)]" : "bg-apagado"}`} />
                  {c.ativa ? "Ativa" : "Pausada"}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${c.corEtiqueta}`}>{c.etiqueta}</span>
              </div>
              <Desenho nome={c.desenho} className="desenho-vivo mx-auto my-4 h-36 w-full" />
              <p className="mt-auto truncate font-medium">{c.titulo}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-fundo">
                <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(3, c.progresso * 100)}%`, background: c.cor }} />
              </div>
              <p className="mt-2 text-xs text-suave">{c.legenda}</p>
            </Link>
          </Revelar>
        ))}
        {/* cartão para criar mais uma */}
        <Revelar efeito="zoom" atraso={visiveis.length * 80}>
          <Link
            href="/mensagens"
            className="group flex h-full min-h-[160px] flex-col sm:min-h-[280px] items-center justify-center rounded-3xl border-2 border-dashed border-borda p-5 text-center transition-colors hover:border-primaria hover:bg-white"
          >
            <span className="grid size-12 place-items-center rounded-full bg-white text-primaria shadow-sm transition-transform group-hover:scale-110">
              <Plus className="size-5" />
            </span>
            <p className="mt-4 font-medium">Nova campanha</p>
            <p className="mt-1 max-w-[200px] text-xs text-suave">Oferta, promoção, aviso, lembrete ou reativação de cliente.</p>
          </Link>
        </Revelar>
      </div>
    </section>
  );
}

/* ---------- Estatísticas (no vídeo: "Statistics") ---------- */

function Variacao({ atual, anterior }: { atual: number; anterior: number }) {
  if (!anterior && !atual) return <span className="text-xs text-apagado">0%</span>;
  const pct = anterior ? Math.round(((atual - anterior) / anterior) * 100) : 100;
  return (
    <span className={`text-xs font-medium ${pct >= 0 ? "text-sucesso" : "text-perigo"}`}>
      {pct >= 0 ? "▲" : "▼"} {Math.abs(pct)}%
    </span>
  );
}

function Estatisticas() {
  const { envios, clientes, config } = useApp();
  const [periodo, setPeriodo] = useState<7 | 14 | 30>(14);
  const hoje = hojeISO();
  const atual = totais(envios, somarDias(hoje, -(periodo - 1)), hoje);
  const anterior = totais(envios, somarDias(hoje, -(periodo * 2 - 1)), somarDias(hoje, -periodo));
  const taxa = (t: Totais) => (t.enviadas ? Math.round((t.responderam / t.enviadas) * 100) : 0);
  const emAberto = clientes.reduce((s, c) => {
    const sit = classificar(c, config.diasAntes);
    return sit === "pago" || sit === "contato" ? s : s + (c.valor ?? 0);
  }, 0);
  const atrasados = clientes.filter((c) => classificar(c, config.diasAntes) === "inadimplente").length;

  const itens = [
    { rotulo: "Enviadas", valor: atual.enviadas.toLocaleString("pt-BR"), extra: <Variacao atual={atual.enviadas} anterior={anterior.enviadas} /> },
    { rotulo: "Responderam", valor: atual.responderam.toLocaleString("pt-BR"), extra: <Variacao atual={atual.responderam} anterior={anterior.responderam} /> },
    { rotulo: "Taxa de resposta", valor: `${taxa(atual)}%`, extra: <Variacao atual={taxa(atual)} anterior={taxa(anterior)} /> },
    { rotulo: "Em aberto", valor: reais(emAberto), extra: <span className={`text-xs ${atrasados ? "text-perigo" : "text-apagado"}`}>{atrasados} em atraso</span> },
  ];

  return (
    <section>
      <TituloSecao
        titulo="Estatísticas"
        href="/historico"
        extra={
          <label className="relative flex items-center">
            <select
              value={periodo}
              onChange={(e) => setPeriodo(+e.target.value as 7 | 14 | 30)}
              className="cursor-pointer appearance-none rounded-full bg-white py-1.5 pr-7 pl-3 text-xs font-medium shadow-[0_0_0_1px_var(--borda)] outline-none"
              aria-label="Período"
            >
              <option value={7}>7 dias</option>
              <option value={14}>14 dias</option>
              <option value={30}>30 dias</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-suave" />
          </label>
        }
      />
      <Revelar>
        <div className="cartao grid grid-cols-2 gap-y-6 p-6 md:grid-cols-4 md:gap-y-0">
          {itens.map((it, i) => (
            <div key={it.rotulo} className={`px-1 md:px-5 ${i > 0 ? "md:border-l md:border-borda" : "md:pl-1"}`}>
              <p className="text-[10.5px] font-medium tracking-[0.12em] text-suave uppercase">{it.rotulo}</p>
              <p className="mt-2 text-[26px] leading-none font-medium tracking-[-0.03em] tabular-nums">{it.valor}</p>
              <div className="mt-2">{it.extra}</div>
            </div>
          ))}
        </div>
      </Revelar>
    </section>
  );
}

/* ---------- Últimos envios (no vídeo: "Shared Files") ---------- */

function UltimosEnvios() {
  const envios = useApp((s) => s.envios);
  const hoje = hojeISO();
  return (
    <section>
      <TituloSecao titulo="Últimos envios" href="/historico" />
      <ul className="space-y-2.5">
        {envios.slice(0, 5).map((e, i) => (
          <Revelar key={e.id} as="li" atraso={i * 50}>
            <div className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3 text-sm shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0_10px_30px_-15px_rgba(0,0,0,0.25)]">
              <Avatar nome={e.nome} />
              <span className="min-w-0 flex-1 truncate font-medium">{e.nome}</span>
              <span className="hidden sm:block">
                <Selo situacao={e.categoria} />
              </span>
              <span className="hidden w-24 text-right text-suave tabular-nums md:block">{e.data.slice(0, 10) === hoje ? `hoje ${formatarHora(e.data)}` : dataCurta(e.data)}</span>
              <span className={`w-20 text-right font-medium ${e.status === "falhou" ? "text-perigo" : e.respondeu ? "text-primaria" : "text-suave"}`}>
                {e.status === "falhou" ? "falhou" : e.respondeu ? "respondeu" : "entregue"}
              </span>
            </div>
          </Revelar>
        ))}
        {envios.length === 0 && <li className="rounded-2xl bg-white px-4 py-6 text-center text-sm text-suave">Nenhum envio ainda.</li>}
      </ul>
    </section>
  );
}

/* ---------- coluna da direita: calendário, desenho e disparo ---------- */

function PainelLateral({ fila }: { fila: ItemFila[] }) {
  const envios = useApp((s) => s.envios);
  const hoje = hojeISO();
  const falhasHoje = envios.filter((e) => e.data.slice(0, 10) === hoje && e.status === "falhou").length;

  return (
    <aside className="cartao flex flex-col p-6">
      <div className="flex items-center justify-between">
        <Link
          href="/historico"
          className="relative grid size-10 place-items-center rounded-full hover:bg-fundo"
          aria-label="Avisos"
          title={falhasHoje ? `${falhasHoje} envio(s) falharam hoje` : "Sem avisos hoje"}
        >
          <Bell className="size-5" />
          {falhasHoje > 0 && <span className="absolute top-2 right-2.5 size-2 rounded-full bg-[var(--g-vermelho)] ring-2 ring-white" />}
        </Link>
        <MenuConta />
      </div>
      <Calendario />
      <Desenho nome="sitting-reading" className="desenho-solto mx-auto my-6 h-44 w-full" />
      <Disparo fila={fila} />
    </aside>
  );
}

function Calendario() {
  const { envios, clientes, config } = useApp();
  const hoje = hojeISO();
  const [mes, setMes] = useState(() => hoje.slice(0, 7)); // AAAA-MM
  const [ano, m] = mes.split("-").map(Number);

  // o que acontece em cada dia: envios (verde), campanha começando (azul), boleto vencendo (laranja)
  const marcas = useMemo(() => {
    const r = new Map<string, { envios: number; campanhas: Campanha[]; boletos: number }>();
    const pega = (d: string) => {
      if (!r.has(d)) r.set(d, { envios: 0, campanhas: [], boletos: 0 });
      return r.get(d)!;
    };
    for (const e of envios) if (e.status === "enviada" && e.data.startsWith(mes)) pega(e.data.slice(0, 10)).envios++;
    for (const c of config.campanhas ?? []) if (c.inicio.startsWith(mes)) pega(c.inicio).campanhas.push(c);
    for (const c of clientes) if (c.vencimento?.startsWith(mes) && !c.pago) pega(c.vencimento).boletos++;
    return r;
  }, [envios, clientes, config.campanhas, mes]);

  const primeiro = new Date(ano, m - 1, 1);
  const vazios = (primeiro.getDay() + 6) % 7; // semana começa na segunda
  const diasNoMes = new Date(ano, m, 0).getDate();
  const muda = (n: number) => {
    const d = new Date(ano, m - 1 + n, 1);
    setMes(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="text-lg font-medium tracking-tight capitalize">
          {MESES[m - 1]} {ano}
        </p>
        <div className="flex gap-1">
          <button onClick={() => muda(-1)} className="grid size-8 place-items-center rounded-full hover:bg-fundo" aria-label="Mês anterior">
            <ChevronLeft className="size-4" />
          </button>
          <button onClick={() => muda(1)} className="grid size-8 place-items-center rounded-full hover:bg-fundo" aria-label="Próximo mês">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 text-center text-[11px] text-apagado">
        {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-y-1 text-center text-sm">
        {Array.from({ length: vazios }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: diasNoMes }, (_, i) => {
          const d = `${mes}-${String(i + 1).padStart(2, "0")}`;
          const k = marcas.get(d);
          const ehHoje = d === hoje;
          const dica = k
            ? [k.envios && `${k.envios} mensagens enviadas`, k.campanhas.length && `começa: ${k.campanhas.map((c) => c.nome).join(", ")}`, k.boletos && `${k.boletos} boleto(s) vencendo`]
                .filter(Boolean)
                .join(" · ")
            : undefined;
          return (
            <div key={d} className="flex flex-col items-center" title={dica}>
              <span className={`grid size-8 place-items-center rounded-full tabular-nums ${ehHoje ? "bg-contraste font-medium text-contraste-texto" : d < hoje ? "text-suave" : ""}`}>{i + 1}</span>
              <span className="flex h-1.5 gap-0.5">
                {k?.envios ? <span className="size-1 rounded-full bg-[var(--g-verde)]" /> : null}
                {k?.campanhas.length ? <span className="size-1 rounded-full bg-[var(--g-azul)]" /> : null}
                {k?.boletos ? <span className="size-1 rounded-full bg-[var(--g-laranja)]" /> : null}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10.5px] text-suave">
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-[var(--g-verde)]" /> envios
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-[var(--g-azul)]" /> campanha
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-[var(--g-laranja)]" /> vencimento
        </span>
      </div>
    </div>
  );
}

function useRelogio(ativo: boolean) {
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    if (!ativo) return;
    const i = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(i);
  }, [ativo]);
  return agora;
}

/** Disparo de hoje (no vídeo: o botão "Team Meetings →") */
function Disparo({ fila }: { fila: ItemFila[] }) {
  const { config, conexao } = useApp();
  const motor = useMotor();
  const agora = useRelogio(motor.rodando);
  const aviso = foraDoHorario(config);
  const emAndamento = motor.total > 0;
  const feitos = motor.total - motor.fila.length;
  const segundos = motor.proximoEm ? Math.max(0, Math.ceil((motor.proximoEm - agora) / 1000)) : null;
  const desconectado = conexao.status !== "conectado";
  const campanhas = fila.filter((f) => f.campanha).length;

  return (
    <div id="disparo" className="scroll-mt-10 space-y-3">
      <div className="rounded-2xl bg-fundo p-4">
        <p className="text-[10.5px] font-medium tracking-[0.12em] text-suave uppercase">Disparo de hoje</p>
        {!emAndamento ? (
          <>
            <p className="mt-1.5 text-[26px] leading-none font-medium tracking-[-0.03em] tabular-nums">
              {fila.length} <span className="text-sm font-normal tracking-normal text-suave">mensage{fila.length === 1 ? "m" : "ns"}</span>
            </p>
            <p className="mt-1.5 text-xs text-suave">
              {fila.length - campanhas} de cobrança · {campanhas} de campanhas
            </p>
          </>
        ) : (
          <>
            <p className="mt-1.5 text-[26px] leading-none font-medium tracking-[-0.03em] tabular-nums">
              {feitos}
              <span className="text-base text-apagado">/{motor.total}</span>
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-primaria transition-[width] duration-500" style={{ width: `${(feitos / motor.total) * 100}%` }} />
            </div>
            <p className="mt-2 text-xs text-suave">
              {motor.fila.length === 0 ? "Concluído" : motor.rodando ? (segundos !== null ? `Próxima em ${segundos}s` : "Enviando…") : desconectado ? "Pausado: WhatsApp desconectado" : "Pausado"}
              {" · simulação 20x mais rápida"}
            </p>
          </>
        )}
        {!emAndamento && aviso && !desconectado && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-alerta">
            <AlertTriangle className="mt-px size-3.5 shrink-0" /> {aviso}
          </p>
        )}
      </div>

      {/* botão principal, no formato do "Team Meetings →" do vídeo */}
      {desconectado && !emAndamento ? (
        <Link href="/conexao" className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 font-medium shadow-[0_0_0_1px_var(--borda)] transition-colors hover:bg-fundo">
          Conectar o WhatsApp <ArrowRight className="size-5" />
        </Link>
      ) : !emAndamento ? (
        <button
          onClick={() => motor.iniciar(fila)}
          disabled={fila.length === 0}
          className="group flex w-full items-center justify-between rounded-2xl bg-contraste px-5 py-4 font-medium text-contraste-texto transition-transform active:scale-[0.98] disabled:opacity-40"
        >
          {fila.length ? "Disparar agora" : "Nada para hoje"} <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {motor.fila.length > 0 && motor.rodando ? (
            <button className="btn-escuro" onClick={motor.pausar}>
              <Pause className="size-4" /> Pausar
            </button>
          ) : (
            <button className="btn-primario" onClick={motor.retomar} disabled={motor.fila.length === 0 || desconectado}>
              <Play className="size-4" /> Continuar
            </button>
          )}
          <button className="btn-secundario" onClick={motor.cancelar}>
            <Square className="size-4" /> {motor.fila.length === 0 ? "Fechar" : "Parar"}
          </button>
        </div>
      )}
    </div>
  );
}
