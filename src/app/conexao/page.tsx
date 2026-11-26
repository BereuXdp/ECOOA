"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Loader2, LogOut, RefreshCw, ShieldAlert, Smartphone } from "lucide-react";
import { Cabecalho, Cartao } from "@/components/ui";
import { CelularQR } from "@/components/Ilustracoes";
import { useApp, useMotor } from "@/lib/store";
import { formatarDataHora, formatarTelefone, novoId } from "@/lib/formato";

const VALIDADE_QR = 45; // segundos, como no WhatsApp real

export default function Conexao() {
  const { conexao, setConexao } = useApp();
  const pausar = useMotor((s) => s.pausar);
  const [codigo, setCodigo] = useState("");
  const [restante, setRestante] = useState(VALIDADE_QR);
  const [lendo, setLendo] = useState(false);

  function gerarQR() {
    setCodigo(`2@${novoId()}${novoId()},${novoId()}==`);
    setRestante(VALIDADE_QR);
    setConexao({ status: "aguardando" });
  }

  useEffect(() => {
    if (conexao.status !== "aguardando") return;
    if (!codigo) gerarQR();
    const i = setInterval(() => setRestante((r) => (r <= 1 ? (gerarQR(), VALIDADE_QR) : r - 1)), 1000);
    return () => clearInterval(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conexao.status]);

  function simularLeitura() {
    setLendo(true);
    setTimeout(() => {
      setConexao({ status: "conectado", numero: "5585988887777", desde: new Date().toISOString() });
      setLendo(false);
    }, 1500);
  }

  return (
    <>
      <Cabecalho titulo="Conexão com o WhatsApp" descricao="As mensagens saem do número da sua empresa. Para isso, conecte o WhatsApp lendo o QR code, como no WhatsApp Web." />

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <Cartao>
          {conexao.status === "conectado" ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="grid size-16 place-items-center rounded-full bg-primaria-clara text-primaria">
                <CheckCircle2 className="size-8" />
              </div>
              <p className="mt-4 text-lg font-semibold">WhatsApp conectado</p>
              <p className="mt-1 text-sm text-suave">
                {conexao.numero && formatarTelefone(conexao.numero)} · desde {conexao.desde && formatarDataHora(conexao.desde)}
              </p>
              <button
                className="btn-perigo mt-6"
                onClick={() => {
                  pausar();
                  setCodigo("");
                  setConexao({ status: "desconectado", numero: undefined, desde: undefined });
                }}
              >
                <LogOut className="size-4" /> Desconectar
              </button>
            </div>
          ) : conexao.status === "aguardando" ? (
            <div className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
              <div className="mx-auto">
                <div className="relative rounded-2xl bg-white p-4 shadow-sm ring-1 ring-borda">
                  <QRCodeSVG value={codigo || "aguarde"} size={216} level="M" />
                  {lendo && (
                    <div className="absolute inset-0 grid place-items-center rounded-2xl bg-white/85">
                      <Loader2 className="size-8 animate-spin text-primaria" />
                    </div>
                  )}
                </div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-suave">
                  <RefreshCw className="size-3" /> novo código em {restante}s
                </p>
              </div>
              <div>
                <p className="mb-3 font-semibold">Para conectar:</p>
                <ol className="space-y-3 text-sm">
                  {[
                    "Abra o WhatsApp no celular da empresa.",
                    "Toque em Mais opções (⋮) ou Configurações e depois em Aparelhos conectados.",
                    "Toque em Conectar um aparelho.",
                    "Aponte o celular para este QR code.",
                  ].map((t, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primaria-clara text-xs font-semibold text-primaria">{i + 1}</span>
                      <span className="pt-0.5">{t}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button className="btn-primario" onClick={simularLeitura} disabled={lendo}>
                    <Smartphone className="size-4" /> Simular leitura do QR
                  </button>
                  <button className="btn-secundario" onClick={() => setConexao({ status: "desconectado" })}>Cancelar</button>
                </div>
                <p className="mt-2 text-xs text-suave">Protótipo: o QR ainda não é real. A conexão de verdade virá pela Evolution API.</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-8 text-center">
              
              <CelularQR className="h-36 w-auto" />
              <p className="mt-4 text-lg font-semibold">Nenhum WhatsApp conectado</p>
              <p className="mt-1 max-w-sm text-sm text-suave">Use um número exclusivo da empresa. Recomendamos o WhatsApp Business.</p>
              <button className="btn-primario mt-6" disabled={!conexao.termosAceitos} onClick={gerarQR}>
                Gerar QR code
              </button>
              {!conexao.termosAceitos && <p className="mt-2 text-xs text-alerta">Aceite os termos ao lado para continuar.</p>}
            </div>
          )}
        </Cartao>

        <section id="termos" className="cartao scroll-mt-6 border-alerta/30 p-5">
          <p className="mb-3 flex items-center gap-2 font-semibold text-alerta">
            <ShieldAlert className="size-5" /> Termos de uso: leia antes
          </p>
          <ul className="space-y-2.5 text-sm text-suave">
            <li>
              <b className="text-texto">Conexão não oficial.</b> Este serviço não usa a API oficial do WhatsApp (Meta). A conexão funciona como o WhatsApp Web.
            </li>
            <li>
              <b className="text-texto">Risco de bloqueio.</b> O WhatsApp pode restringir ou banir números que enviam muitas mensagens. Respeitar as pausas e o limite diário reduz, mas não elimina, esse risco.
            </li>
            <li>
              <b className="text-texto">Só envia.</b> O sistema não lê nem responde mensagens; ele só conta quantos clientes responderam. As respostas chegam normalmente no seu celular.
            </li>
            <li>
              <b className="text-texto">Contatos autorizados.</b> Envie só para clientes que têm relação com a sua empresa. Você é responsável pelo conteúdo enviado.
            </li>
          </ul>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-alerta-clara p-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-[var(--primaria)]"
              checked={conexao.termosAceitos}
              onChange={(e) => setConexao({ termosAceitos: e.target.checked })}
            />
            <span>Li e entendo que a conexão não é oficial e que existe risco de bloqueio do número.</span>
          </label>
        </section>
      </div>
    </>
  );
}
