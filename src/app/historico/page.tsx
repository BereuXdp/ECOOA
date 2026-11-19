"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Download, History, Search } from "lucide-react";
import { Cabecalho, Selo, Vazio } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatarDataHora, formatarTelefone } from "@/lib/formato";
import { CATEGORIAS, NOME_CATEGORIA, TIPOS_CAMPANHA, type TipoMensagem } from "@/lib/tipos";

type FiltroStatus = "todos" | "enviada" | "falhou" | "respondeu";

export default function Historico() {
  const { envios, limparTudo } = useApp();
  const [status, setStatus] = useState<FiltroStatus>("todos");
  const [cat, setCat] = useState<TipoMensagem | "todas">("todas");
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<string | null>(null);
  const [limite, setLimite] = useState(50);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return envios.filter(
      (e) =>
        (status === "todos" || (status === "respondeu" ? e.respondeu : e.status === status)) &&
        (cat === "todas" || e.categoria === cat) &&
        (!t || e.nome.toLowerCase().includes(t) || e.telefone.includes(t))
    );
  }, [envios, status, cat, busca]);

  function exportar() {
    const linhas = [["Data", "Cliente", "Telefone", "Tipo", "Status", "Erro", "Respondeu", "Mensagem"]];
    for (const e of filtrados)
      linhas.push([formatarDataHora(e.data), e.nome, e.telefone, NOME_CATEGORIA[e.categoria], e.status, e.erro ?? "", e.respondeu ? "sim" : "não", e.texto.replace(/\n/g, " ")]);
    const csv = "﻿" + linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `historico-envios.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const total = { enviada: envios.filter((e) => e.status === "enviada").length, falhou: envios.filter((e) => e.status === "falhou").length, respondeu: envios.filter((e) => e.respondeu).length };

  return (
    <>
      <Cabecalho
        titulo="Histórico de envios"
        descricao="Registro de cada mensagem: quando saiu, para quem, se falhou e se o cliente respondeu."
        acoes={
          envios.length > 0 && (
            <>
              <button className="btn-secundario" onClick={exportar}>
                <Download className="size-4" /> Exportar CSV
              </button>
              <button className="btn-perigo" onClick={() => confirm("Apagar todos os clientes e o histórico deste navegador?") && limparTudo()}>
                Limpar dados
              </button>
            </>
          )
        }
      />

      {envios.length === 0 ? (
        <div className="cartao">
          <Vazio icone={<History className="size-6" />} titulo="Nenhum envio ainda" texto="Quando o disparo rodar, cada mensagem aparece aqui." />
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {(
              [
                ["todos", `Todos ${envios.length}`],
                ["enviada", `Enviadas ${total.enviada}`],
                ["falhou", `Falharam ${total.falhou}`],
                ["respondeu", `Responderam ${total.respondeu}`],
              ] as [FiltroStatus, string][]
            ).map(([v, r]) => (
              <button
                key={v}
                onClick={() => setStatus(v)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${status === v ? "border-contraste bg-contraste font-medium text-contraste-texto" : "border-transparent bg-cartao text-texto hover:bg-cartao-2"}`}
              >
                {r}
              </button>
            ))}
            <select className="campo w-auto py-1.5" value={cat} onChange={(e) => setCat(e.target.value as TipoMensagem | "todas")}>
              <option value="todas">Todos os tipos</option>
              <optgroup label="Cobrança automática">
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>{NOME_CATEGORIA[c]}</option>
                ))}
              </optgroup>
              <optgroup label="Campanhas">
                {TIPOS_CAMPANHA.map((c) => (
                  <option key={c} value={c}>{NOME_CATEGORIA[c]}</option>
                ))}
              </optgroup>
            </select>
            <div className="relative ml-auto w-full sm:w-60">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-suave" />
              <input className="campo py-1.5 pl-9" placeholder="Buscar cliente" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </div>
          </div>

          <ul className="cartao divide-y divide-borda overflow-hidden">
            {filtrados.slice(0, limite).map((e) => (
              <li key={e.id}>
                <button onClick={() => setAberto(aberto === e.id ? null : e.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-cartao-2/60">
                  <span className={`size-2 shrink-0 rounded-full ${e.status === "enviada" ? "bg-primaria" : "bg-perigo"}`} />
                  <span className="w-24 shrink-0 text-xs text-suave tabular-nums">{formatarDataHora(e.data)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{e.nome}</span>
                    <span className="block text-xs text-suave">{formatarTelefone(e.telefone)}</span>
                  </span>
                  <span className="hidden sm:block"><Selo situacao={e.categoria} /></span>
                  <span className="w-24 text-right text-xs">
                    {e.status === "falhou" ? <span className="text-perigo">{e.erro}</span> : e.respondeu ? <span className="font-medium text-primaria">respondeu</span> : <span className="text-suave">entregue</span>}
                  </span>
                  <ChevronDown className={`size-4 shrink-0 text-suave transition-transform ${aberto === e.id ? "rotate-180" : ""}`} />
                </button>
                {aberto === e.id && <p className="entrar mx-4 mb-3 rounded-xl bg-cartao-2 p-3 text-sm whitespace-pre-wrap">{e.texto}</p>}
              </li>
            ))}
            {filtrados.length === 0 && <li className="p-8 text-center text-sm text-suave">Nada com esses filtros.</li>}
          </ul>
          {filtrados.length > limite && (
            <div className="mt-4 text-center">
              <button className="btn-secundario" onClick={() => setLimite(limite + 50)}>Mostrar mais ({filtrados.length - limite})</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
