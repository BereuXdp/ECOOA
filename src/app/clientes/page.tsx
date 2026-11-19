"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Receipt, Search, Trash2, Undo2, Upload, Users } from "lucide-react";
import { Avatar, Cabecalho, Selo, Vazio } from "@/components/ui";
import { useApp } from "@/lib/store";
import { classificar } from "@/lib/regras";
import { diasEntre, formatarData, formatarDataHora, formatarMoeda, formatarTelefone, hojeISO } from "@/lib/formato";
import { NOME_CATEGORIA, type Cliente, type Situacao } from "@/lib/tipos";

type Aba = "contatos" | "cobrancas";
type FiltroCobranca = Exclude<Situacao, "contato"> | "todos";
const FILTROS: FiltroCobranca[] = ["todos", "inadimplente", "a_vencer", "emitido", "pago"];

/** Lê ?aba= e ?situacao= (os atalhos do painel abrem a aba de cobranças já filtrada) */
function lerUrl(): { aba: Aba; filtro: FiltroCobranca } {
  const p = new URLSearchParams(window.location.search);
  const s = p.get("situacao") ?? "";
  const filtro = (FILTROS as string[]).includes(s) ? (s as FiltroCobranca) : "todos";
  const aba: Aba = p.get("aba") === "cobrancas" || filtro !== "todos" ? "cobrancas" : "contatos";
  return { aba, filtro };
}

export default function Contatos() {
  const { clientes, envios, config, marcarPago, removerCliente } = useApp();
  const inicial = useMemo(lerUrl, []);
  const [aba, setAba] = useState<Aba>(inicial.aba);
  const [filtro, setFiltro] = useState<FiltroCobranca>(inicial.filtro);
  const [busca, setBusca] = useState("");
  const hoje = hojeISO();

  // envios por telefone: quantas mensagens e a última
  const porTelefone = useMemo(() => {
    const m = new Map<string, { total: number; ultima?: string; respondeu: boolean }>();
    for (const e of envios) {
      if (e.status !== "enviada") continue;
      const r = m.get(e.telefone) ?? { total: 0, respondeu: false };
      r.total++;
      if (!r.ultima || e.data > r.ultima) r.ultima = e.data;
      if (e.respondeu) r.respondeu = true;
      m.set(e.telefone, r);
    }
    return m;
  }, [envios]);

  const termo = busca.trim().toLowerCase();
  const bate = (c: Cliente) => !termo || c.nome.toLowerCase().includes(termo) || c.telefone.includes(termo.replace(/\D/g, "") || "§");

  const contatos = useMemo(() => [...clientes].sort((a, b) => a.nome.localeCompare(b.nome)), [clientes]);

  const cobrancas = useMemo(
    () =>
      clientes
        .filter((c) => c.vencimento)
        .map((c) => ({ c, s: classificar(c, config.diasAntes, hoje) as Exclude<Situacao, "contato"> }))
        .sort((a, b) => a.c.vencimento!.localeCompare(b.c.vencimento!)),
    [clientes, config.diasAntes, hoje]
  );
  const contagem = useMemo(() => {
    const r: Record<string, number> = { todos: cobrancas.length };
    for (const { s } of cobrancas) r[s] = (r[s] ?? 0) + 1;
    return r;
  }, [cobrancas]);

  const remover = (c: Cliente) => confirm(`Remover ${c.nome} da lista?`) && removerCliente(c.id);

  return (
    <>
      <Cabecalho
        titulo="Contatos"
        descricao={
          aba === "contatos"
            ? "As pessoas que recebem as suas mensagens: campanhas, avisos e cobranças."
            : `Os boletos que vieram na planilha. A situação é calculada pela data: vencido é inadimplente; até ${config.diasAntes} dias antes é “perto de vencer”.`
        }
        acoes={
          <Link href="/importar" className="btn-primario">
            <Upload className="size-4" /> Importar planilha
          </Link>
        }
      >
        {/* abas */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full bg-cartao-2 p-1 text-sm" role="tablist">
            {(
              [
                ["contatos", "Contatos", Users, contatos.length],
                ["cobrancas", "Cobranças", Receipt, cobrancas.length],
              ] as const
            ).map(([id, rotulo, Icone, n]) => (
              <button
                key={id}
                role="tab"
                aria-selected={aba === id}
                onClick={() => setAba(id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 transition-colors ${aba === id ? "bg-contraste font-medium text-contraste-texto" : "text-suave hover:text-texto"}`}
              >
                <Icone className="size-4" /> {rotulo} <span className="tabular-nums opacity-60">{n}</span>
              </button>
            ))}
          </div>
          <div className="relative ml-auto w-full sm:w-64">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-suave" />
            <input className="campo pl-9" placeholder="Buscar nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
        </div>
      </Cabecalho>

      {/* ---------- aba Contatos ---------- */}
      {aba === "contatos" &&
        (clientes.length === 0 ? (
          <div className="cartao">
            <Vazio
              titulo="Nenhum contato ainda"
              texto="Importe a sua planilha de contatos (CSV, Excel ou Google Planilhas) para começar."
              acao={<Link href="/importar" className="btn-primario">Importar planilha</Link>}
            />
          </div>
        ) : (
          <div className="cartao overflow-hidden">
            <table className="hidden w-full text-sm md:table">
              <thead className="border-b border-borda text-left text-xs text-suave">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Contato</th>
                  <th className="px-5 py-3.5 font-medium">WhatsApp</th>
                  <th className="px-5 py-3.5 font-medium">Mensagens recebidas</th>
                  <th className="px-5 py-3.5 font-medium">Última mensagem</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-borda">
                {contatos.filter(bate).map((c) => {
                  const r = porTelefone.get(c.telefone);
                  return (
                    <tr key={c.id} className="hover:bg-cartao-2/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar nome={c.nome} />
                          <span className="font-medium">{c.nome}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-suave tabular-nums">{formatarTelefone(c.telefone)}</td>
                      <td className="px-5 py-3 tabular-nums">
                        {r?.total ?? 0}
                        {r?.respondeu && <span className="ml-2 text-xs text-primaria">respondeu</span>}
                      </td>
                      <td className="px-5 py-3 text-suave">{r?.ultima ? formatarDataHora(r.ultima) : "-"}</td>
                      <td className="px-5 py-3 text-right">
                        <BotaoRemover onClick={() => remover(c)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <ul className="divide-y divide-borda md:hidden">
              {contatos.filter(bate).map((c) => {
                const r = porTelefone.get(c.telefone);
                return (
                  <li key={c.id} className="flex items-center gap-3 p-4">
                    <Avatar nome={c.nome} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.nome}</p>
                      <p className="text-xs text-suave">
                        {formatarTelefone(c.telefone)} · {r?.total ?? 0} mensage{r?.total === 1 ? "m" : "ns"}
                      </p>
                    </div>
                    <BotaoRemover onClick={() => remover(c)} />
                  </li>
                );
              })}
            </ul>
            {contatos.filter(bate).length === 0 && <p className="p-8 text-center text-sm text-suave">Ninguém com esse nome ou telefone.</p>}
          </div>
        ))}

      {/* ---------- aba Cobranças ---------- */}
      {aba === "cobrancas" && (
        <>
          {cobrancas.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {FILTROS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFiltro(f)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    filtro === f ? "border-contraste bg-contraste font-medium text-contraste-texto" : "border-transparent bg-cartao text-texto hover:bg-cartao-2"
                  }`}
                >
                  {f === "todos" ? "Todas" : NOME_CATEGORIA[f]} <span className="tabular-nums opacity-70">{contagem[f] ?? 0}</span>
                </button>
              ))}
            </div>
          )}

          {cobrancas.length === 0 ? (
            <div className="cartao">
              <Vazio
                titulo="Nenhuma cobrança"
                texto="Para cobrar pelo ECOOA, importe uma planilha com as colunas de valor e vencimento do boleto. Os contatos que tiverem esses dados aparecem aqui."
                acao={<Link href="/importar" className="btn-primario">Importar planilha</Link>}
              />
            </div>
          ) : (
            <div className="cartao overflow-hidden">
              <table className="hidden w-full text-sm md:table">
                <thead className="border-b border-borda text-left text-xs text-suave">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Contato</th>
                    <th className="px-5 py-3.5 font-medium">Valor</th>
                    <th className="px-5 py-3.5 font-medium">Vencimento</th>
                    <th className="px-5 py-3.5 font-medium">Situação</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-borda">
                  {cobrancas
                    .filter(({ c, s }) => (filtro === "todos" || s === filtro) && bate(c))
                    .map(({ c, s }) => {
                      const dif = diasEntre(hoje, c.vencimento!);
                      return (
                        <tr key={c.id} className="hover:bg-cartao-2/50">
                          <td className="px-5 py-3">
                            <p className="font-medium">{c.nome}</p>
                            <p className="text-xs text-suave">{formatarTelefone(c.telefone)}</p>
                          </td>
                          <td className="px-5 py-3 font-medium tabular-nums">{formatarMoeda(c.valor ?? 0)}</td>
                          <td className="px-5 py-3">
                            <p className="tabular-nums">{formatarData(c.vencimento!)}</p>
                            {s !== "pago" && (
                              <p className={`text-xs ${dif < 0 ? "text-perigo" : "text-suave"}`}>
                                {dif < 0 ? `${-dif} dia${dif === -1 ? "" : "s"} em atraso` : dif === 0 ? "vence hoje" : `em ${dif} dia${dif === 1 ? "" : "s"}`}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <Selo situacao={s} />
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex justify-end">
                              <BotaoPago pago={c.pago} onClick={() => marcarPago(c.id, !c.pago)} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              <ul className="divide-y divide-borda md:hidden">
                {cobrancas
                  .filter(({ c, s }) => (filtro === "todos" || s === filtro) && bate(c))
                  .map(({ c, s }) => (
                    <li key={c.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 truncate font-medium">{c.nome}</p>
                        <Selo situacao={s} />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm">
                          <span className="font-semibold">{formatarMoeda(c.valor ?? 0)}</span> <span className="text-suave">· vence {formatarData(c.vencimento!)}</span>
                        </p>
                        <BotaoPago pago={c.pago} onClick={() => marcarPago(c.id, !c.pago)} />
                      </div>
                    </li>
                  ))}
              </ul>
              {cobrancas.filter(({ c, s }) => (filtro === "todos" || s === filtro) && bate(c)).length === 0 && (
                <p className="p-8 text-center text-sm text-suave">Nenhuma cobrança nesse filtro.</p>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}

function BotaoRemover({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-lg p-2 text-suave hover:bg-perigo-clara hover:text-perigo" title="Remover da lista" aria-label="Remover da lista">
      <Trash2 className="size-4" />
    </button>
  );
}

function BotaoPago({ pago, onClick }: { pago: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        pago ? "text-suave hover:bg-cartao-2" : "bg-sucesso-clara text-sucesso hover:opacity-80"
      }`}
    >
      {pago ? <Undo2 className="size-3.5" /> : <Check className="size-3.5" />}
      {pago ? "Desfazer pago" : "Marcar pago"}
    </button>
  );
}
