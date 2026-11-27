"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CalendarClock, Receipt, RotateCcw } from "lucide-react";
import { Cabecalho, COR_CATEGORIA, Interruptor } from "@/components/ui";
import { PreviaMensagem } from "@/components/PreviaMensagem";
import { useApp } from "@/lib/store";
import { classificar, descreverRegra, montarMensagem, VARIAVEIS } from "@/lib/regras";
import { CONFIG_PADRAO } from "@/lib/padrao";
import { hojeISO, somarDias } from "@/lib/formato";
import { CATEGORIAS, NOME_CATEGORIA, type Categoria, type Cliente } from "@/lib/tipos";

const DESCRICAO_COBRANCA: Record<Categoria, string> = {
  emitido: "Quando o boleto é emitido e ainda falta tempo para vencer.",
  a_vencer: "Lembrete nos dias antes do vencimento.",
  inadimplente: "Depois que o boleto venceu sem pagamento.",
};

export default function Mensagens() {
  const { config, setConfig, clientes } = useApp();
  const [cat, setCat] = useState<Categoria>("a_vencer");

  return (
    <>
      <Cabecalho titulo="Mensagens" descricao="O texto de cada situação do boleto. O ECOOA escolhe sozinho qual mandar para cada cliente, pela data de vencimento. Tudo é salvo na hora." />

      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* ---------- lista ---------- */}
        <aside>
          <p className="etiqueta mb-3">Situações do boleto</p>
          <div className="space-y-2">
            {CATEGORIAS.map((c) => {
              const ativo = cat === c;
              return (
                <button
                  key={c}
                  onClick={() => setCat(c)}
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
        </aside>

        {/* ---------- editor ---------- */}
        <EditorCobranca
          cat={cat}
          clientes={clientes}
          onTexto={(c, texto) => setConfig({ modelos: { ...config.modelos, [c]: texto } })}
          onAtivo={(c, v) => setConfig({ regras: { ...config.regras, [c]: { ...config.regras[c], ativo: v } } })}
        />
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
  return lista[0] ?? { id: "x", nome: "Maria Aparecida", telefone: "5585999999999", valor: 1250, vencimento: somarDias(hojeISO(), 2), link: "https://exemplo.com.br/boleto", pago: false };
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
  const contato = exemploContato(daCategoria);

  return (
    <section className="cartao grid gap-6 p-5 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="etiqueta">Situação do boleto</p>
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
