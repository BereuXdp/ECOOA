"use client";

import { ShieldCheck } from "lucide-react";
import { Cabecalho, Cartao, COR_CATEGORIA, Interruptor } from "@/components/ui";
import { useApp } from "@/lib/store";
import { descreverRegra } from "@/lib/regras";
import { CATEGORIAS, NOME_CATEGORIA, type Categoria, type ModoRepeticao, type Regra } from "@/lib/tipos";

const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const MODOS: { modo: ModoRepeticao; rotulo: string }[] = [
  { modo: "dias_seguidos", rotulo: "Dias seguidos" },
  { modo: "a_cada", rotulo: "A cada X dias" },
  { modo: "semanal", rotulo: "Semanal" },
];

export default function Agendamento() {
  const { config, setConfig } = useApp();

  function mudarRegra(c: Categoria, p: Partial<Regra>) {
    const atual = { ...config.regras[c], ...p };
    // ajusta a quantidade de dias para o que cada modo aceita
    if (p.modo === "a_cada" && ![2, 3].includes(atual.dias)) atual.dias = 2;
    if (p.modo === "dias_seguidos" && (atual.dias < 1 || atual.dias > 5)) atual.dias = 1;
    setConfig({ regras: { ...config.regras, [c]: atual } });
  }

  const media = (config.intervaloMin + config.intervaloMax) / 2;
  const porHora = Math.floor(3600 / Math.max(1, media));
  const intervaloArriscado = config.intervaloMin < 20;

  return (
    <>
      <Cabecalho titulo="Agendamento" descricao="Quando e com que frequência cada cliente recebe a mensagem. As mudanças são salvas na hora." />

      <div className="grid gap-4 lg:grid-cols-3">
        {CATEGORIAS.map((c) => {
          const r = config.regras[c];
          return (
            <Cartao key={c} className={r.ativo ? "" : "opacity-70"}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-semibold">
                  <span className="size-2.5 rounded-full" style={{ background: COR_CATEGORIA[c] }} />
                  {NOME_CATEGORIA[c]}
                </p>
                <Interruptor ligado={r.ativo} onChange={(v) => mudarRegra(c, { ativo: v })} rotulo={`Ativar ${NOME_CATEGORIA[c]}`} />
              </div>

              <fieldset disabled={!r.ativo} className="space-y-4">
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-cartao-2 p-1">
                  {MODOS.map((m) => (
                    <button
                      key={m.modo}
                      onClick={() => mudarRegra(c, { modo: m.modo })}
                      className={`rounded-lg px-1 py-1.5 text-xs transition-colors ${r.modo === m.modo ? "bg-cartao font-medium shadow-sm" : "text-suave"}`}
                    >
                      {m.rotulo}
                    </button>
                  ))}
                </div>

                {r.modo === "dias_seguidos" && (
                  <div>
                    <p className="rotulo">Por quantos dias</p>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Opcao key={n} ativo={r.dias === n} onClick={() => mudarRegra(c, { dias: n })}>{n}</Opcao>
                      ))}
                    </div>
                  </div>
                )}
                {r.modo === "a_cada" && (
                  <div>
                    <p className="rotulo">Repetir a cada</p>
                    <div className="flex gap-1.5">
                      {[2, 3].map((n) => (
                        <Opcao key={n} ativo={r.dias === n} onClick={() => mudarRegra(c, { dias: n })}>{n} dias</Opcao>
                      ))}
                    </div>
                  </div>
                )}
                {r.modo === "semanal" && (
                  <div>
                    <label className="rotulo">Dia da semana</label>
                    <select className="campo" value={r.diaSemana} onChange={(e) => mudarRegra(c, { diaSemana: +e.target.value })}>
                      {SEMANA.map((d, i) => (
                        <option key={d} value={i}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}
                {c === "a_vencer" && (
                  <div>
                    <label className="rotulo">Começar quantos dias antes do vencimento</label>
                    <input type="number" min={1} max={10} className="campo" value={config.diasAntes} onChange={(e) => setConfig({ diasAntes: Math.min(10, Math.max(1, +e.target.value || 1)) })} />
                  </div>
                )}
              </fieldset>
              <p className="mt-4 rounded-lg bg-cartao-2 px-3 py-2 text-xs text-suave">
                Resumo: <b className="text-texto">{descreverRegra(r)}</b>
                {r.ativo && r.modo !== "semanal" && c === "inadimplente" && " enquanto o boleto estiver em aberto"}
              </p>
            </Cartao>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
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

function Opcao({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`min-w-10 flex-1 rounded-lg border px-2 py-2 text-sm transition-colors ${ativo ? "border-primaria bg-primaria-clara font-medium text-primaria" : "border-borda hover:bg-cartao-2"}`}
    >
      {children}
    </button>
  );
}
