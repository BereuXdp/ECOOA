"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Bell, CalendarClock, Gift, Megaphone, MessageSquareText, Plus, RotateCcw, Tag, Trash2, UserRoundCheck, Users } from "lucide-react";
import { Cabecalho, Interruptor } from "@/components/ui";
import { PreviaMensagem } from "@/components/PreviaMensagem";
import { useApp } from "@/lib/store";
import { descreverRegra, montarMensagem, VARIAVEIS } from "@/lib/regras";
import { MODELO_CAMPANHA, novaCampanha } from "@/lib/padrao";
import { hojeISO, novoId } from "@/lib/formato";
import { NOME_TIPO, TIPOS_CAMPANHA, type Campanha, type Cliente, type ModoRepeticao, type TipoCampanha } from "@/lib/tipos";

const ICONE_TIPO: Record<TipoCampanha, React.ComponentType<{ className?: string }>> = {
  oferta: Tag,
  promocao: Gift,
  aviso: Megaphone,
  lembrete: Bell,
  reativacao: UserRoundCheck,
  outro: MessageSquareText,
};

const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function Mensagens() {
  const { config, clientes, salvarCampanha, removerCampanha } = useApp();
  const campanhas = config.campanhas ?? [];
  const [selId, setSelId] = useState<string | null>(() => campanhas[0]?.id ?? null);
  const [escolhendoTipo, setEscolhendoTipo] = useState(false);

  const campanha = campanhas.find((c) => c.id === selId) ?? campanhas[0];

  function criar(tipo: TipoCampanha) {
    const c = novaCampanha(tipo, novoId(), hojeISO());
    salvarCampanha(c);
    setSelId(c.id);
    setEscolhendoTipo(false);
  }

  return (
    <>
      <Cabecalho
        titulo="Mensagens"
        descricao="Ofertas, promoções, avisos, lembretes e o que mais você quiser mandar para os seus contatos. Tudo é salvo na hora."
        acoes={
          <button className="btn-primario" onClick={() => setEscolhendoTipo((v) => !v)}>
            <Plus className="size-4" /> Nova mensagem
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
                  {NOME_TIPO[t]}
                </button>
              );
            })}
          </div>
        )}
      </Cabecalho>

      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* ---------- lista ---------- */}
        <aside>
          <p className="etiqueta mb-3">Suas mensagens</p>
          <div className="space-y-2">
              {campanhas.map((c) => {
                const Icone = ICONE_TIPO[c.tipo];
                const ativo = campanha?.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelId(c.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${ativo ? "bg-contraste text-contraste-texto" : "bg-cartao hover:bg-cartao-2"}`}
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${ativo ? "bg-white/15" : "bg-primaria-clara text-primaria"}`}>
                      <Icone className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.nome}</span>
                      <span className={`block truncate text-xs ${ativo ? "opacity-60" : "text-suave"}`}>
                        {NOME_TIPO[c.tipo]} · {descreverRegra(c.regra, true)}
                      </span>
                    </span>
                    <Status ligado={c.ativo} />
                  </button>
                );
              })}
              {campanhas.length === 0 && (
                <button onClick={() => setEscolhendoTipo(true)} className="w-full rounded-2xl border border-dashed border-borda p-4 text-left text-sm text-suave hover:border-primaria hover:text-primaria">
                  Nenhuma mensagem ainda. Crie uma oferta, promoção ou aviso.
                </button>
              )}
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
              if (!confirm(`Apagar a mensagem “${campanha.nome}”?`)) return;
              removerCampanha(campanha.id);
              setSelId(null);
            }}
          />
        ) : (
          <section className="cartao grid place-items-center p-10 text-center">
            <div>
              <p className="text-lg font-medium">Crie a sua primeira mensagem</p>
              <p className="mt-1 text-sm text-suave">Escolha o tipo e escreva o texto. Ela vai para todos os seus contatos, no ritmo que você definir.</p>
              <button className="btn-primario mx-auto mt-5" onClick={() => setEscolhendoTipo(true)}>
                <Plus className="size-4" /> Nova mensagem
              </button>
            </div>
          </section>
        )}
      </div>
    </>
  );
}


function Status({ ligado }: { ligado: boolean }) {
  return <span className={`size-2 shrink-0 rounded-full ${ligado ? "bg-[var(--g-verde)]" : "bg-apagado"}`} title={ligado ? "Ativa" : "Pausada"} />;
}

/* ---------- editor de texto compartilhado ---------- */

function EditorTexto({ texto, onChange, padrao }: { texto: string; onChange: (t: string) => void; padrao?: string }) {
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
            title={v.desc}
            className="rounded-lg border border-borda bg-cartao-2 px-2.5 py-1 font-mono text-xs transition-colors hover:border-primaria hover:text-primaria"
          >
            {`{${v.chave}}`}
          </button>
        ))}
      </div>
    </div>
  );
}

function exemploContato(lista: Cliente[]): Cliente {
  return lista[0] ?? { id: "x", nome: "Maria Aparecida", telefone: "5585999999999", link: "https://exemplo.com.br/link" };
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
  const contato = exemploContato(clientes);

  return (
    <section className="cartao grid gap-6 p-5 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <label className="rotulo" htmlFor="nome-camp">Nome da mensagem</label>
            <input id="nome-camp" className="campo text-base font-medium" value={c.nome} onChange={(e) => muda({ nome: e.target.value })} />
          </div>
          <div className="flex items-center gap-3 pt-7">
            <span className="text-sm">{c.ativo ? "Ativa" : "Pausada"}</span>
            <Interruptor ligado={c.ativo} onChange={(v) => muda({ ativo: v })} rotulo="Ativar mensagem" />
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
                  <Icone className="size-3.5" /> {NOME_TIPO[t]}
                </button>
              );
            })}
          </div>
        </div>

        <EditorTexto texto={c.texto} onChange={(texto) => muda({ texto })} padrao={MODELO_CAMPANHA[c.tipo].texto} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="rotulo">Para quem</p>
            <p className="campo flex items-center gap-2 bg-cartao-2">
              <Users className="size-4 text-suave" /> Todos os contatos ({clientes.length})
            </p>
            <Link href="/clientes" className="mt-1.5 inline-block text-xs text-suave underline">
              Ver contatos
            </Link>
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
            <Trash2 className="size-4" /> Apagar mensagem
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
