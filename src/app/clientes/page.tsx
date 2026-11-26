"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Trash2, Upload } from "lucide-react";
import { Avatar, Cabecalho, Vazio } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatarDataHora, formatarTelefone } from "@/lib/formato";
import type { Cliente } from "@/lib/tipos";

export default function Contatos() {
  const { clientes, envios, removerCliente } = useApp();
  const [busca, setBusca] = useState("");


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

  const remover = (c: Cliente) => confirm(`Remover ${c.nome} da lista?`) && removerCliente(c.id);

  return (
    <>
      <Cabecalho
        titulo="Contatos"
        descricao="As pessoas que recebem as suas mensagens: ofertas, promoções, avisos e lembretes."
        acoes={
          <Link href="/importar" className="btn-primario">
            <Upload className="size-4" /> Importar planilha
          </Link>
        }
      >
        <div className="relative w-full sm:w-64">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-suave" />
          <input className="campo pl-9" placeholder="Buscar nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
      </Cabecalho>

      {/* ---------- lista ---------- */}
      {clientes.length === 0 ? (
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
