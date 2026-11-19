"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Bell, CalendarClock, Gift, Megaphone, MessageSquareText, Plus, Receipt, RotateCcw, Tag, Trash2, UserRoundCheck } from "lucide-react";
import { Cabecalho, COR_CATEGORIA, Interruptor } from "@/components/ui";
import { PreviaMensagem } from "@/components/PreviaMensagem";
import { useApp } from "@/lib/store";
import { classificar, descreverRegra, montarMensagem, noPublico, VARIAVEIS } from "@/lib/regras";
import { CONFIG_PADRAO, novaCampanha } from "@/lib/padrao";
import { hojeISO, novoId, somarDias } from "@/lib/formato";
import {
  CATEGORIAS,
  NOME_CATEGORIA,
  NOME_PUBLICO,
  TIPOS_CAMPANHA,
  type Campanha,
  type Categoria,
  type Cliente,
  type ModoRepeticao,
  type Publico,
  type TipoCampanha,
} from "@/lib/tipos";

const ICONE_TIPO: Record<TipoCampanha, React.ComponentType<{ className?: string }>> = {
  oferta: Tag,
  promocao: Gift,
  aviso: Megaphone,
  lembrete: Bell,
  reativacao: UserRoundCheck,
  outro: MessageSquareText,
};

const DESCRICAO_COBRANCA: Record<Categoria, string> = {
  emitido: "Quando o boleto é emitido e ainda falta tempo para vencer.",
  a_vencer: "Lembrete nos dias antes do vencimento.",
  inadimplente: "Depois que o boleto venceu sem pagamento.",
};

const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

type Selecao = { tipo: "campanha"; id: string } | { tipo: "cobranca"; cat: Categoria };

export default function Mensagens() {
  const { config, setConfig, clientes, salvarCampanha, removerCampanha } = useApp();
  const campanhas = config.campanhas ?? [];
  const [sel, setSel] = useState<Selecao>(() => (campanhas[0] ? { tipo: "campanha", id: campanhas[0].id } : { tipo: "cobranca", cat: "a_vencer" }));
  const [escolhendoTipo, setEscolhendoTipo] = useState(false);

  const campanha = sel.tipo === "campanha" ? campanhas.find((c) => c.id === sel.id) : undefined;

  function criar(tipo: TipoCampanha) {
    const c = novaCampanha(tipo, novoId(), hojeISO());
    salvarCampanha(c);
    setSel({ tipo: "campanha", id: c.id });
    setEscolhendoTipo(false);
  }

  return (
    <>
      <Cabecalho
        titulo="Mensagens"
        descricao="Campanhas para ofertas, promoções, avisos e o que mais você quiser mandar, e a cobrança automática de boletos. Tudo é salvo na hora."
        acoes={
          <button className="btn-primario" onClick={() => setEscolhendoTipo((v) => !v)}>
            <Plus className="size-4" /> Nova campanha
          </button>
        }
      >
        {escolhendoTipo && (
          <div className="entrar grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {TIPOS_CAMPANHA.map((t) => {
              const Icone = ICONE_TIPO[t];
              return (
                <button key={t} onClick={() => criar(t)} className="flex items-center gap-2.5 rounded-2xl bg-cartao px-4 py-3 text-left text-sm shadow-[0_0_0_1px_var(--borda)] transition-colors hover:bg-primaria-clara hover:text-primaria">
                  <Icone className="size-4 text-primaria" />
                  {NOME_CATEGORIA[t]}
                </button>
              );
            })}
          </div>
        )}
      </Cabecalho>

      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* ---------- lista ---------- */}
        <aside className="space-y-6">
          <div>
            <p className="etiqueta mb-3">Campanhas</p>
            <div className="space-y-2">
              {campanhas.map((c) => {
                const Icone = ICONE_TIPO[c.tipo];
                const ativo = sel.tipo === "campanha" && sel.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSel({ tipo: "campanha", id: c.id })}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${ativo ? "bg-contraste text-contraste-texto" : "bg-cartao hover:bg-cartao-2"}`}
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${ativo ? "bg-white/15" : "bg-primaria-clara text-primaria"}`}>
                      <Icone className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.nome}</span>
                      <span className={`block truncate text-xs ${ativo ? "opacity-60" : "text-suave"}`}>
                        {NOME_CATEGORIA[c.tipo]} · {descreverRegra(c.regra, true)}
                      </span>
                    </span>
                    <Status ligado={c.ativo} />
                  </button>
                );
              })}
              {campanhas.length === 0 && (
                <button onClick={() => setEscolhendoTipo(true)} className="w-full rounded-2xl border border-dashed border-borda p-4 text-left text-sm text-suave hover:border-primaria hover:text-primaria">
                  Nenhuma campanha ainda. Crie uma oferta, promoção ou aviso.
                </button>
              )}
            </div>
          </div>

          <div>
            <p className="etiqueta mb-3">Cobrança automática</p>
            <div className="space-y-2">
              {CATEGORIAS.map((c) => {
                const ativo = sel.tipo === "cobranca" && sel.cat === c;
                return (
                  <button
                    key={c}
                    onClick={() => setSel({ tipo: "cobranca", cat: c })}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${ativo ? "bg-contraste text-contraste-texto" : "bg-cartao hover:bg-cartao-2"}`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${COR_CATEGORIA[c]} 16%, transparent)`, color: COR_CATEGORIA[c] }}>
                      <Receipt className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{NOME_CATEGORIA[c]}</span>
                      <span className={`block truncate text-xs ${ativo ? "opacity-60" : "text-suave"}`}>{descreverRegra(config.regras[c])}</span>
                    </span>
                    <Status ligado={config.regras[c].ativo} />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ---------- editor ---------- */}
        {campanha ? (
          <EditorCampanha
            key={campanha.id}
            campanha={campanha}
            clientes={clientes}
            onChange={salvarCampanha}
            onRemover={() => {
              if (!confirm(`Apagar a campanha “${campanha.nome}”?`)) return;
              removerCampanha(campanha.id);
              setSel({ tipo: "cobranca", cat: "a_vencer" });
            }}
          />
        ) : (
          <EditorCobranca
            cat={sel.tipo === "cobranca" ? sel.cat : "a_vencer"}
            clientes={clientes}
            onTexto={(cat, texto) => setConfig({ modelos: { ...config.modelos, [cat]: texto } })}
            onAtivo={(cat, v) => setConfig({ regras: { ...config.regras, [cat]: { ...config.regras[cat], ativo: v } } })}
          />
        )}
      </div>
    </>
  );
}

function Status({ ligado }: { ligado: boolean }) {
  return <span className={`size-2 shrink-0 rounded-full ${ligado ? "bg-[var(--g-verde)]" : "bg-apagado"}`} title={ligado ? "Ativa" : "Pausada"} />;
}

/* ---------- editor de texto compartilhado ---------- */

function EditorTexto({ texto, onChange, padrao, soGerais }: { texto: string; onChange: (t: string) => void; padrao?: string; soGerais?: boolean }) {
  const area = useRef<HTMLTextAreaElement>(null);
  function inserir(chave: string) {
    const el = area.current;
    const trecho = `{${chave}}`;
    if (!el) return onChange(texto + trecho);
    const ini = el.selectionStart,
      fim = el.selectionEnd;
    onChange(texto.slice(0, ini) + trecho + texto.slice(fim));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(ini + trecho.length, ini + trecho.length);
    });
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="rotulo mb-0">Texto da mensagem</label>
        {padrao !== undefined && (
          <button className="flex items-center gap-1 text-xs text-suave hover:text-texto" onClick={() => onChange(padrao)}>
            <RotateCcw className="size-3" /> Texto padrão
          </button>
        )}
      </div>
      <textarea ref={area} className="campo min-h-48 resize-y leading-relaxed" value={texto} onChange={(e) => onChange(e.target.value)} />
      <p className="mt-1 text-right text-xs text-suave">{texto.length} caracteres · *negrito* e _itálico_ funcionam no WhatsApp</p>
      <p className="mt-3 mb-2 text-sm font-medium">Inserir variável</p>
      <div className="flex flex-wrap gap-1.5">
        {VARIAVEIS.map((v) => (
          <button
            key={v.chave}
            onClick={() => inserir(v.chave)}
            title={v.cobranca && soGerais ? `${v.desc} (só para contatos com boleto)` : v.desc}
            className="rounded-lg border border-borda bg-cartao-2 px-2.5 py-1 font-mono text-xs transition-colors hover:border-primaria hover:text-primaria"
          >
            {`{${v.chave}}`}
            {v.cobranca && soGerais && <span className="ml-1 text-apagado">· boleto</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

function exemploContato(lista: Cliente[], comBoleto: boolean): Cliente {
  return (
    lista[0] ?? {
      id: "x",
      nome: "Maria Aparecida",
      telefone: "5585999999999",
      valor: comBoleto ? 1250 : undefined,
      vencimento: comBoleto ? somarDias(hojeISO(), 2) : undefined,
      link: "https://exemplo.com.br/link",
      pago: false,
    }
  );
}

/* ---------- campanha ---------- */

function EditorCampanha({ campanha: c, clientes, onChange, onRemover }: { campanha: Campanha; clientes: Cliente[]; onChange: (c: Campanha) => void; onRemover: () => void }) {
  const { config } = useApp();
  const muda = (p: Partial<Campanha>) => onChange({ ...c, ...p });
  const mudaRegra = (p: Partial<Campanha["regra"]>) => {
    const regra = { ...c.regra, ...p };
    if (p.modo === "a_cada" && ![2, 3].includes(regra.dias)) regra.dias = 2;
    if (p.modo === "dias_seguidos" && (regra.dias < 1 || regra.dias > 5)) regra.dias = 1;
    muda({ regra });
  };
  const publico = useMemo(() => clientes.filter((x) => noPublico(c.publico, classificar(x, config.diasAntes))), [clientes, c.publico, config.diasAntes]);
  const contato = exemploContato(publico, false);

  return (
    <section className="cartao grid gap-6 p-5 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <label className="rotulo" htmlFor="nome-camp">Nome da campanha</label>
            <input id="nome-camp" className="campo text-base font-medium" value={c.nome} onChange={(e) => muda({ nome: e.target.value })} />
          </div>
          <div className="flex items-center gap-3 pt-7">
            <span className="text-sm">{c.ativo ? "Ativa" : "Pausada"}</span>
            <Interruptor ligado={c.ativo} onChange={(v) => muda({ ativo: v })} rotulo="Ativar campanha" />
          </div>
        </div>

        <div>
          <p className="rotulo">Tipo</p>
          <div className="flex flex-wrap gap-1.5">
            {TIPOS_CAMPANHA.map((t) => {
              const Icone = ICONE_TIPO[t];
              return (
                <button
                  key={t}
                  onClick={() => muda({ tipo: t })}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${c.tipo === t ? "bg-contraste text-contraste-texto" : "bg-cartao-2 hover:bg-borda"}`}
                >
                  <Icone className="size-3.5" /> {NOME_CATEGORIA[t]}
                </button>
              );
            })}
          </div>
        </div>

        <EditorTexto texto={c.texto} onChange={(texto) => muda({ texto })} soGerais />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="rotulo">Para quem</label>
            <select className="campo" value={c.publico} onChange={(e) => muda({ publico: e.target.value as Publico })}>
              {(Object.keys(NOME_PUBLICO) as Publico[]).map((p) => (
                <option key={p} value={p}>{NOME_PUBLICO[p]}</option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-suave">
              {publico.length} contato{publico.length === 1 ? "" : "s"} hoje
            </p>
          </div>
          <div>
            <label className="rotulo">Repetição</label>
            <select className="campo" value={c.regra.modo} onChange={(e) => mudaRegra({ modo: e.target.value as ModoRepeticao })}>
              <option value="dias_seguidos">Dias seguidos</option>
              <option value="a_cada">A cada X dias</option>
              <option value="semanal">Toda semana</option>
            </select>
          </div>
          <div>
            {c.regra.modo === "dias_seguidos" && (
              <>
                <label className="rotulo">Por quantos dias</label>
                <select className="campo" value={c.regra.dias} onChange={(e) => mudaRegra({ dias: +e.target.value })}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n === 1 ? "1 dia (envio único)" : `${n} dias`}</option>
                  ))}
                </select>
              </>
            )}
            {c.regra.modo === "a_cada" && (
              <>
                <label className="rotulo">Repetir a cada</label>
                <select className="campo" value={c.regra.dias} onChange={(e) => mudaRegra({ dias: +e.target.value })}>
                  <option value={2}>2 dias</option>
                  <option value={3}>3 dias</option>
                </select>
              </>
            )}
            {c.regra.modo === "semanal" && (
              <>
                <label className="rotulo">Dia da semana</label>
                <select className="campo" value={c.regra.diaSemana} onChange={(e) => mudaRegra({ diaSemana: +e.target.value })}>
                  {SEMANA.map((d, i) => (
                    <option key={d} value={i}>{d}</option>
                  ))}
                </select>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="rotulo">Começa em</label>
              <input type="date" className="campo" value={c.inicio} onChange={(e) => muda({ inicio: e.target.value || hojeISO() })} />
            </div>
            <div>
              <label className="rotulo">Termina em</label>
              <input type="date" className="campo" value={c.fim ?? ""} min={c.inicio} onChange={(e) => muda({ fim: e.target.value || undefined })} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-5">
          <p className="flex items-center gap-2 text-xs text-suave">
            <CalendarClock className="size-4" /> Respeita o horário, as pausas e o limite diário do{" "}
            <Link href="/agendamento" className="underline">
              agendamento
            </Link>
            .
          </p>
          <button className="btn-perigo py-2" onClick={onRemover}>
            <Trash2 className="size-4" /> Apagar campanha
          </button>
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <p className="mb-3 text-center text-sm text-suave">
          Prévia para <b className="text-texto">{contato.nome}</b>
        </p>
        <PreviaMensagem texto={montarMensagem(c.texto, contato, config.empresa)} contato={config.empresa} />
      </div>
    </section>
  );
}

/* ---------- cobrança automática ---------- */

function EditorCobranca({
  cat,
  clientes,
  onTexto,
  onAtivo,
}: {
  cat: Categoria;
  clientes: Cliente[];
  onTexto: (c: Categoria, t: string) => void;
  onAtivo: (c: Categoria, v: boolean) => void;
}) {
  const { config } = useApp();
  const regra = config.regras[cat];
  const daCategoria = useMemo(() => clientes.filter((x) => classificar(x, config.diasAntes) === cat), [clientes, cat, config.diasAntes]);
  const contato = exemploContato(daCategoria, true);

  return (
    <section className="cartao grid gap-6 p-5 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="etiqueta">Cobrança automática</p>
            <h2 className="mt-2 text-2xl font-medium tracking-tight">{NOME_CATEGORIA[cat]}</h2>
            <p className="mt-1 text-sm text-suave">{DESCRICAO_COBRANCA[cat]}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm">{regra.ativo ? "Ativa" : "Pausada"}</span>
            <Interruptor ligado={regra.ativo} onChange={(v) => onAtivo(cat, v)} rotulo={`Ativar ${NOME_CATEGORIA[cat]}`} />
          </div>
        </div>

        <EditorTexto texto={config.modelos[cat]} onChange={(t) => onTexto(cat, t)} padrao={CONFIG_PADRAO.modelos[cat]} />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-5 text-sm">
          <p className="text-suave">
            Envio: <b className="text-texto">{descreverRegra(regra).toLowerCase()}</b> · {daCategoria.length} contato{daCategoria.length === 1 ? "" : "s"} nesta situação hoje
          </p>
          <Link href="/agendamento" className="btn-secundario py-2">
            <CalendarClock className="size-4" /> Mudar a repetição
          </Link>
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <p className="mb-3 text-center text-sm text-suave">
          Prévia para <b className="text-texto">{contato.nome}</b>
        </p>
        <PreviaMensagem texto={montarMensagem(config.modelos[cat], contato, config.empresa)} contato={config.empresa} />
      </div>
    </section>
  );
}
