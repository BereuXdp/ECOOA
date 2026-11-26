"use client";

import Link from "next/link";
import { MessageSquareText, ShieldCheck } from "lucide-react";
import { Cabecalho, Cartao, Interruptor } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function Agendamento() {
  const { config, setConfig } = useApp();

  const media = (config.intervaloMin + config.intervaloMax) / 2;
  const porHora = Math.floor(3600 / Math.max(1, media));
  const intervaloArriscado = config.intervaloMin < 20;

  return (
    <>
      <Cabecalho titulo="Agendamento" descricao="Regras que valem para todos os disparos: ritmo de envio e horário. As mudanças são salvas na hora." />

      <Link href="/mensagens" className="cartao mb-4 flex items-center gap-3 p-4 text-sm transition-colors hover:bg-cartao-2">
        <MessageSquareText className="size-4 shrink-0 text-primaria" />
        <span>A frequência de cada mensagem (dias seguidos, a cada X dias ou semanal) é escolhida na própria mensagem, em <b>Mensagens</b>.</span>
      </Link>
      <div className="grid gap-4 lg:grid-cols-2">
        <Cartao titulo="Proteção do número">
          <p className="mb-4 text-sm text-suave">Mandar muitas mensagens em sequência pode fazer o WhatsApp bloquear o número. Por isso o envio é um por vez, com pausa aleatória entre eles.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="rotulo">Pausa mínima (seg)</label>
              <input type="number" min={5} className="campo" value={config.intervaloMin} onChange={(e) => setConfig({ intervaloMin: Math.max(5, +e.target.value || 5), intervaloMax: Math.max(config.intervaloMax, +e.target.value || 5) })} />
            </div>
            <div>
              <label className="rotulo">Pausa máxima (seg)</label>
              <input type="number" min={config.intervaloMin} className="campo" value={config.intervaloMax} onChange={(e) => setConfig({ intervaloMax: Math.max(config.intervaloMin, +e.target.value || config.intervaloMin) })} />
            </div>
            <div className="col-span-2">
              <label className="rotulo">Limite de mensagens por dia</label>
              <input type="number" min={1} className="campo" value={config.limiteDiario} onChange={(e) => setConfig({ limiteDiario: Math.max(1, +e.target.value || 1) })} />
            </div>
          </div>
          <p className={`mt-4 flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${intervaloArriscado ? "bg-alerta-clara text-alerta" : "bg-primaria-clara text-primaria"}`}>
            <ShieldCheck className="size-4 shrink-0" />
            {intervaloArriscado ? "Pausa abaixo de 20 segundos aumenta o risco de bloqueio." : `Ritmo seguro: cerca de ${porHora} mensagens por hora.`}
          </p>
        </Cartao>

        <Cartao titulo="Horário de envio">
          <p className="mb-4 text-sm text-suave">Fora deste horário nada é enviado; o que sobrar fica para o próximo dia.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="rotulo">Começa às</label>
              <input type="time" className="campo" value={config.horaInicio} onChange={(e) => setConfig({ horaInicio: e.target.value })} />
            </div>
            <div>
              <label className="rotulo">Termina às</label>
              <input type="time" className="campo" value={config.horaFim} onChange={(e) => setConfig({ horaFim: e.target.value })} />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-cartao-2 p-3">
            <div>
              <p className="text-sm font-medium">Só em dias úteis</p>
              <p className="text-xs text-suave">Não envia sábado nem domingo</p>
            </div>
            <Interruptor ligado={config.soDiasUteis} onChange={(v) => setConfig({ soDiasUteis: v })} rotulo="Só dias úteis" />
          </div>
        </Cartao>
      </div>
    </>
  );
}