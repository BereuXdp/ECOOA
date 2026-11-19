"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Eye, EyeOff, KeyRound, Loader2, RefreshCw, Server, Webhook, XCircle } from "lucide-react";
import { Cabecalho, Cartao } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatarDataHora } from "@/lib/formato";

type Resultado = { ok: boolean; mensagem: string } | null;

async function testar(corpo: Record<string, string>): Promise<{ ok: boolean; mensagem: string }> {
  try {
    const r = await fetch("/api/integracoes/testar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
    return await r.json();
  } catch {
    return { ok: false, mensagem: "Não consegui fazer o teste agora." };
  }
}

function gerarChave() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return "ecooa_sk_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function Aviso({ r }: { r: Resultado }) {
  if (!r) return null;
  return (
    <p className={`entrar mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm ${r.ok ? "bg-sucesso-clara text-sucesso" : "bg-perigo-clara text-perigo"}`}>
      {r.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <XCircle className="mt-0.5 size-4 shrink-0" />}
      {r.mensagem}
    </p>
  );
}

function Copiar({ texto }: { texto: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      className="btn-secundario px-3 py-2 text-xs"
      onClick={() => {
        navigator.clipboard?.writeText(texto);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      <Copy className="size-3.5" /> {ok ? "Copiado" : "Copiar"}
    </button>
  );
}

export default function Integracoes() {
  const { integracoes, setIntegracoes } = useApp();
  const ev = integracoes.evolution;
  const wh = integracoes.webhook;
  const [verChave, setVerChave] = useState(false);
  const [testandoEv, setTestandoEv] = useState(false);
  const [resEv, setResEv] = useState<Resultado>(ev.mensagem ? { ok: ev.status === "ok", mensagem: ev.mensagem } : null);
  const [testandoWh, setTestandoWh] = useState(false);
  const [resWh, setResWh] = useState<Resultado>(null);

  const mudaEv = (p: Partial<typeof ev>) => setIntegracoes((i) => ({ ...i, evolution: { ...i.evolution, ...p } }));
  const mudaWh = (p: Partial<typeof wh>) => setIntegracoes((i) => ({ ...i, webhook: { ...i.webhook, ...p } }));

  const urlBase = typeof window !== "undefined" ? window.location.origin : "https://app.ecooa.com.br";
  const exemplo = `curl -X POST ${urlBase}/api/v1/disparos \\
  -H "Authorization: Bearer ${integracoes.chaveApi ? integracoes.chaveApi.slice(0, 14) + "…" : "SUA_CHAVE"}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "telefone": "5585999999999",
    "nome": "Maria",
    "mensagem": "Oi, {primeiro_nome}! Seu pedido saiu para entrega."
  }'`;

  return (
    <>
      <Cabecalho
        titulo="Integrações"
        descricao="Ligue o ECOOA ao servidor do WhatsApp e aos seus outros sistemas: avise um sistema quando algo acontecer (webhook) ou peça disparos de fora (API)."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ---------- Evolution API ---------- */}
        <Cartao titulo="Servidor do WhatsApp (Evolution API)" icone={Server} className="lg:row-span-2">
          <p className="-mt-1 mb-5 text-sm text-suave">
            É o servidor que faz a ponte com o WhatsApp e envia as mensagens de verdade. Preencha com os dados da sua instalação da Evolution API.
          </p>
          <div className="space-y-4">
            <div>
              <label className="rotulo" htmlFor="ev-url">Endereço do servidor</label>
              <input id="ev-url" className="campo" placeholder="https://evolution.suaempresa.com.br" value={ev.url} onChange={(e) => mudaEv({ url: e.target.value.trim() })} />
            </div>
            <div>
              <label className="rotulo" htmlFor="ev-key">API key</label>
              <div className="relative">
                <input
                  id="ev-key"
                  type={verChave ? "text" : "password"}
                  className="campo pr-11 font-mono"
                  placeholder="chave global ou da instância"
                  value={ev.apiKey}
                  onChange={(e) => mudaEv({ apiKey: e.target.value.trim() })}
                  autoComplete="off"
                />
                <button className="absolute top-1/2 right-3 -translate-y-1/2 text-suave hover:text-texto" onClick={() => setVerChave((v) => !v)} aria-label={verChave ? "Esconder" : "Mostrar"}>
                  {verChave ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="rotulo" htmlFor="ev-inst">Nome da instância</label>
              <input id="ev-inst" className="campo" placeholder="ecoa-confeccao" value={ev.instancia} onChange={(e) => mudaEv({ instancia: e.target.value.trim() })} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              className="btn-primario"
              disabled={!ev.url || testandoEv}
              onClick={async () => {
                setTestandoEv(true);
                const r = await testar({ tipo: "evolution", url: ev.url, apiKey: ev.apiKey, instancia: ev.instancia });
                setResEv(r);
                mudaEv({ status: r.ok ? "ok" : "erro", mensagem: r.mensagem, testadoEm: new Date().toISOString() });
                setTestandoEv(false);
              }}
            >
              {testandoEv ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />} Testar conexão
            </button>
            {ev.testadoEm && <span className="text-xs text-suave">Último teste: {formatarDataHora(ev.testadoEm)}</span>}
          </div>
          <Aviso r={resEv} />

          <div className="mt-6 rounded-2xl bg-cartao-2 p-4 text-xs leading-relaxed text-suave">
            <p className="mb-1 font-medium text-texto">Como fica hoje</p>
            O teste conversa de verdade com o servidor. Os disparos do protótipo ainda são simulados: ligar o envio real pela Evolution é a próxima etapa, junto com o
            banco de dados. Os dados ficam salvos só neste navegador; num sistema publicado, a API key fica no servidor.
          </div>
        </Cartao>

        {/* ---------- Webhook ---------- */}
        <Cartao titulo="Webhook" icone={Webhook}>
          <p className="-mt-1 mb-5 text-sm text-suave">O ECOOA avisa outro sistema (CRM, planilha, automação) sempre que algo acontecer com um envio.</p>
          <label className="rotulo" htmlFor="wh-url">URL que recebe os avisos</label>
          <input id="wh-url" className="campo" placeholder="https://seu-sistema.com.br/webhooks/ecoa" value={wh.url} onChange={(e) => mudaWh({ url: e.target.value.trim() })} />
          <p className="rotulo mt-4">Avisar quando</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["enviada", "Mensagem enviada"],
                ["falhou", "Envio falhou"],
                ["respondeu", "Cliente respondeu"],
              ] as const
            ).map(([k, r]) => (
              <label key={k} className="flex cursor-pointer items-center gap-2 rounded-full bg-cartao-2 px-3 py-1.5 text-sm">
                <input type="checkbox" className="size-4 accent-[var(--primaria)]" checked={wh.eventos[k]} onChange={(e) => mudaWh({ eventos: { ...wh.eventos, [k]: e.target.checked } })} />
                {r}
              </label>
            ))}
          </div>
          <div className="mt-5">
            <button
              className="btn-secundario"
              disabled={!wh.url || testandoWh}
              onClick={async () => {
                setTestandoWh(true);
                setResWh(await testar({ tipo: "webhook", url: wh.url }));
                setTestandoWh(false);
              }}
            >
              {testandoWh ? <Loader2 className="size-4 animate-spin" /> : <Webhook className="size-4" />} Enviar evento de teste
            </button>
          </div>
          <Aviso r={resWh} />
        </Cartao>

        {/* ---------- API do ECOOA ---------- */}
        <Cartao titulo="API do ECOOA" icone={KeyRound}>
          <p className="-mt-1 mb-5 text-sm text-suave">Para outro sistema pedir um disparo (por exemplo, a sua loja avisar que o pedido saiu para entrega).</p>
          {integracoes.chaveApi ? (
            <>
              <label className="rotulo">Chave secreta</label>
              <div className="flex gap-2">
                <code className="campo truncate font-mono text-xs leading-5">{integracoes.chaveApi.slice(0, 12) + "••••••••••••••••" + integracoes.chaveApi.slice(-4)}</code>
                <Copiar texto={integracoes.chaveApi} />
              </div>
              <button
                className="mt-3 text-xs text-suave underline hover:text-texto"
                onClick={() => confirm("Gerar uma nova chave? A atual para de funcionar.") && setIntegracoes((i) => ({ ...i, chaveApi: gerarChave() }))}
              >
                Gerar nova chave
              </button>
              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between">
                  <p className="rotulo mb-0">Exemplo de pedido</p>
                  <Copiar texto={exemplo} />
                </div>
                <pre className="overflow-x-auto rounded-2xl bg-[#1d1d1f] p-4 font-mono text-[11px] leading-relaxed text-[#f5f5f7]">{exemplo}</pre>
                <p className="mt-2 text-xs text-suave">Esse endereço passa a responder quando o ECOOA for publicado com servidor próprio.</p>
              </div>
            </>
          ) : (
            <button className="btn-primario" onClick={() => setIntegracoes((i) => ({ ...i, chaveApi: gerarChave() }))}>
              <KeyRound className="size-4" /> Gerar chave de API
            </button>
          )}
        </Cartao>
      </div>
    </>
  );
}
