"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, Download, FileSpreadsheet, Link2, Loader2, Upload } from "lucide-react";
import { Cabecalho, Cartao } from "@/components/ui";
import { useApp } from "@/lib/store";
import { adivinharMapa, CAMPOS, converter, lerArquivo, lerCSV, linkCSVGoogle, type Campo, type Linha } from "@/lib/planilha";
import { formatarData, formatarMoeda, formatarTelefone } from "@/lib/formato";

type Passo = "fonte" | "colunas" | "revisar";

export default function Importar() {
  const router = useRouter();
  const { adicionarClientes, setClientes, clientes } = useApp();
  const [passo, setPasso] = useState<Passo>("fonte");
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [origem, setOrigem] = useState("");
  const [mapa, setMapa] = useState<Record<Campo, string>>({} as Record<Campo, string>);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [link, setLink] = useState("");
  const [arrastando, setArrastando] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const colunas = useMemo(() => (linhas[0] ? Object.keys(linhas[0]) : []), [linhas]);
  const resultado = useMemo(() => (passo === "revisar" ? converter(linhas, mapa) : null), [passo, linhas, mapa]);

  function receber(dados: Linha[], nome: string) {
    if (!dados.length) {
      setErro("A planilha está vazia ou sem linha de cabeçalho.");
      return;
    }
    setLinhas(dados);
    setOrigem(nome);
    setMapa(adivinharMapa(Object.keys(dados[0])));
    setErro("");
    setPasso("colunas");
  }

  async function abrirArquivo(f?: File) {
    if (!f) return;
    setCarregando(true);
    try {
      receber(await lerArquivo(f), f.name);
    } catch {
      setErro("Não consegui ler esse arquivo. Use CSV ou Excel (.xlsx).");
    } finally {
      setCarregando(false);
    }
  }

  async function abrirGoogle() {
    const csv = linkCSVGoogle(link);
    if (!csv) return setErro("Cole o link de uma planilha do Google (docs.google.com/spreadsheets/...).");
    setCarregando(true);
    try {
      const r = await fetch(`/api/planilha?url=${encodeURIComponent(csv)}`);
      if (!r.ok) throw new Error((await r.json()).erro);
      receber(await lerCSV(await r.text()), "Google Planilhas");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao buscar a planilha.");
    } finally {
      setCarregando(false);
    }
  }

  async function usarExemplo() {
    const r = await fetch("/exemplo-clientes.csv");
    receber(await lerCSV(await r.text()), "exemplo-clientes.csv");
  }

  const faltaObrigatorio = CAMPOS.some((c) => c.obrigatorio && !mapa[c.campo]);

  return (
    <>
      <Cabecalho titulo="Importar planilha" descricao="Traga a lista de contatos. Só nome e telefone são obrigatórios. Valor e vencimento do boleto são opcionais e ativam a cobrança automática para aquele contato.">
        <ol className="flex flex-wrap gap-2 text-sm">
          {(["fonte", "colunas", "revisar"] as Passo[]).map((p, i) => {
            const atual = ["fonte", "colunas", "revisar"].indexOf(passo);
            return (
              <li
                key={p}
                className={`flex items-center gap-2 rounded-full px-3.5 py-2 ${i === atual ? "bg-contraste font-medium text-contraste-texto" : i < atual ? "bg-cartao" : "bg-cartao text-suave"}`}
              >
                <span className={`grid size-5 place-items-center rounded-full text-[11px] font-semibold ${i <= atual ? "bg-primaria text-white" : "bg-cartao-2"}`}>{i + 1}</span>
                {["Escolher planilha", "Conferir colunas", "Revisar e salvar"][i]}
              </li>
            );
          })}
        </ol>
      </Cabecalho>

      {erro && (
        <p className="mb-4 flex items-start gap-2 rounded-xl bg-perigo-clara p-3 text-sm text-perigo">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {erro}
        </p>
      )}

      {passo === "fonte" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Cartao titulo="Arquivo do computador">
            <button
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                abrirArquivo(e.dataTransfer.files[0]);
              }}
              className={`flex w-full flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                arrastando ? "border-primaria bg-primaria-clara" : "border-borda hover:border-primaria/60 hover:bg-cartao-2"
              }`}
            >
              {carregando ? <Loader2 className="size-7 animate-spin text-primaria" /> : <Upload className="size-7 text-primaria" />}
              <p className="mt-3 font-medium">Arraste a planilha aqui ou clique para escolher</p>
              <p className="mt-1 text-sm text-suave">CSV ou Excel (.xlsx). Usa a primeira aba.</p>
            </button>
            <input ref={input} type="file" accept=".csv,.txt,.xlsx,.xls" className="hidden" onChange={(e) => abrirArquivo(e.target.files?.[0])} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={usarExemplo} className="btn-secundario">
                <FileSpreadsheet className="size-4" /> Usar planilha de exemplo
              </button>
              <a href="/exemplo-clientes.csv" download className="btn-secundario">
                <Download className="size-4" /> Baixar modelo
              </a>
            </div>
          </Cartao>

          <Cartao titulo="Google Planilhas">
            <label className="rotulo" htmlFor="link">Link da planilha</label>
            <div className="flex gap-2">
              <input id="link" className="campo" placeholder="https://docs.google.com/spreadsheets/d/..." value={link} onChange={(e) => setLink(e.target.value)} />
              <button className="btn-primario shrink-0" onClick={abrirGoogle} disabled={!link || carregando}>
                <Link2 className="size-4" /> Buscar
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-cartao-2 p-4 text-sm text-suave">
              <p className="font-medium text-texto">Como liberar a planilha</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                <li>No Google Planilhas, clique em <b>Compartilhar</b>.</li>
                <li>Em “Acesso geral”, escolha <b>Qualquer pessoa com o link</b> (leitor).</li>
                <li>Copie o link e cole aqui.</li>
              </ol>
              <p className="mt-3 text-xs">Na versão final, a conexão será por conta de serviço do Google, sem deixar a planilha pública.</p>
            </div>
          </Cartao>
        </div>
      )}

      {passo === "colunas" && (
        <Cartao>
          <p className="mb-4 text-sm text-suave">
            <b className="text-texto">{origem}</b> · {linhas.length} linhas. Confira qual coluna da planilha corresponde a cada informação.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAMPOS.map(({ campo, rotulo, obrigatorio }) => (
              <div key={campo}>
                <label className="rotulo">
                  {rotulo} {obrigatorio ? <span className="text-perigo">*</span> : <span className="font-normal text-suave">(opcional)</span>}
                </label>
                <select className="campo" value={mapa[campo]} onChange={(e) => setMapa({ ...mapa, [campo]: e.target.value })}>
                  <option value="">— não usar —</option>
                  {colunas.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {mapa[campo] && <p className="mt-1 truncate text-xs text-suave">ex.: {String(linhas[0]?.[mapa[campo]] ?? "")}</p>}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-between gap-2">
            <button className="btn-secundario" onClick={() => setPasso("fonte")}>
              <ArrowLeft className="size-4" /> Voltar
            </button>
            <button className="btn-primario" disabled={faltaObrigatorio} onClick={() => setPasso("revisar")}>
              Continuar
            </button>
          </div>
        </Cartao>
      )}

      {passo === "revisar" && resultado && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="cartao flex items-center gap-3 p-4">
              <CheckCircle2 className="size-6 text-primaria" />
              <div>
                <p className="text-xl font-semibold">{resultado.validos.length}</p>
                <p className="text-xs text-suave">linhas prontas para importar</p>
              </div>
            </div>
            <div className="cartao flex items-center gap-3 p-4">
              <AlertCircle className={`size-6 ${resultado.problemas.length ? "text-perigo" : "text-suave"}`} />
              <div>
                <p className="text-xl font-semibold">{resultado.problemas.length}</p>
                <p className="text-xs text-suave">linhas com problema (serão ignoradas)</p>
              </div>
            </div>
          </div>

          {resultado.problemas.length > 0 && (
            <Cartao titulo="Corrija na planilha">
              <ul className="max-h-48 space-y-1.5 overflow-auto text-sm">
                {resultado.problemas.map((p) => (
                  <li key={p.linha} className="flex gap-2">
                    <span className="w-16 shrink-0 text-suave">Linha {p.linha}</span>
                    <span className="font-medium">{p.nome}</span>
                    <span className="text-perigo">{p.motivo}</span>
                  </li>
                ))}
              </ul>
            </Cartao>
          )}

          <Cartao titulo="Prévia">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="text-left text-xs text-suave">
                  <tr>
                    <th className="pb-2 font-medium">Nome</th>
                    <th className="pb-2 font-medium">WhatsApp</th>
                    <th className="pb-2 font-medium">Valor</th>
                    <th className="pb-2 font-medium">Vencimento</th>
                    <th className="pb-2 font-medium">Pago</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borda">
                  {resultado.validos.slice(0, 8).map((c) => (
                    <tr key={c.id}>
                      <td className="py-2">{c.nome}</td>
                      <td className="py-2 tabular-nums">{formatarTelefone(c.telefone)}</td>
                      <td className="py-2 tabular-nums">{c.valor !== undefined ? formatarMoeda(c.valor) : "-"}</td>
                      <td className="py-2 tabular-nums">{c.vencimento ? formatarData(c.vencimento) : "-"}</td>
                      <td className="py-2">{c.pago ? "sim" : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {resultado.validos.length > 8 && <p className="mt-2 text-xs text-suave">e mais {resultado.validos.length - 8}…</p>}
            </div>
          </Cartao>

          <div className="flex flex-wrap justify-between gap-2">
            <button className="btn-secundario" onClick={() => setPasso("colunas")}>
              <ArrowLeft className="size-4" /> Voltar
            </button>
            <div className="flex flex-wrap gap-2">
              {clientes.length > 0 && (
                <button
                  className="btn-secundario"
                  disabled={!resultado.validos.length}
                  onClick={() => {
                    if (confirm(`Apagar os ${clientes.length} clientes atuais e ficar só com os da planilha?`)) {
                      setClientes(resultado.validos);
                      router.push("/clientes");
                    }
                  }}
                >
                  Substituir lista atual
                </button>
              )}
              <button
                className="btn-primario"
                disabled={!resultado.validos.length}
                onClick={() => {
                  adicionarClientes(resultado.validos);
                  router.push("/clientes");
                }}
              >
                {clientes.length ? "Adicionar / atualizar" : "Importar"} {resultado.validos.length} clientes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
