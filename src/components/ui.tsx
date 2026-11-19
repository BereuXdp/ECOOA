import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import type { Situacao, TipoCampanha } from "@/lib/tipos";
import { NOME_CATEGORIA } from "@/lib/tipos";
import { CaixaVazia } from "./Ilustracoes";

/** Título grande da página (referência Zentra). `children` aparece abaixo (abas, passos). */
export function Cabecalho({
  titulo,
  etiqueta,
  descricao,
  acoes,
  children,
}: {
  titulo: string;
  etiqueta?: string;
  descricao?: string;
  acoes?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {/* rótulo editorial espaçado acima do título */}
          <p className="etiqueta mb-3">{etiqueta ?? `Ecooa · ${titulo}`}</p>
          <h1 className="text-3xl font-medium tracking-[-0.03em] sm:text-[40px] sm:leading-[1.1]">{titulo}</h1>
          {descricao && <p className="mt-2 max-w-2xl text-sm text-suave">{descricao}</p>}
        </div>
        {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

/** Botão "⋯" redondo do canto dos cartões. Leva para a tela relacionada. */
export function MaisOpcoes({ href, rotulo }: { href: string; rotulo: string }) {
  return (
    <Link href={href} className="btn-redondo size-9" title={rotulo} aria-label={rotulo}>
      <MoreHorizontal className="size-4" />
    </Link>
  );
}

/** Ícone redondo branco ao lado do título dos cartões */
export function IconeTitulo({ icone: Icone }: { icone: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fundo text-texto shadow-[0_0_0_1px_var(--borda)]">
      <Icone className="size-[17px]" strokeWidth={2} />
    </span>
  );
}

export function Cartao({
  titulo,
  icone,
  acao,
  mais,
  children,
  className = "",
}: {
  titulo?: React.ReactNode;
  icone?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  acao?: React.ReactNode;
  mais?: { href: string; rotulo: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`cartao p-5 sm:p-6 ${className}`}>
      {(titulo || acao || mais) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {titulo && (
            <div className="flex items-center gap-3">
              {icone && <IconeTitulo icone={icone} />}
              <h2 className="text-lg font-medium tracking-tight">{titulo}</h2>
            </div>
          )}
          <div className="flex items-center gap-2">
            {acao}
            {mais && <MaisOpcoes {...mais} />}
          </div>
        </div>
      )}
      {children}
    </section>
  );
}

const ESTILO_SELO: Partial<Record<Situacao | TipoCampanha, string>> = {
  emitido: "bg-info-clara text-info",
  a_vencer: "bg-alerta-clara text-alerta",
  inadimplente: "bg-perigo-clara text-perigo",
  pago: "bg-sucesso-clara text-sucesso",
};
// sem cobrança e campanhas (oferta, promoção…) usam o selo neutro
const SELO_NEUTRO = "bg-cartao-2 text-texto";

export function Selo({ situacao }: { situacao: Situacao | TipoCampanha }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${ESTILO_SELO[situacao] ?? SELO_NEUTRO}`}>
      <span className="size-1.5 rounded-full" style={{ background: COR_CATEGORIA[situacao] }} />
      {NOME_CATEGORIA[situacao]}
    </span>
  );
}

/** Cores dos gráficos (cores de sistema da Apple). Campanhas usam o azul da marca. */
export const COR_CATEGORIA: Record<Situacao | TipoCampanha, string> = {
  emitido: "var(--g-azul)",
  a_vencer: "var(--g-laranja)",
  inadimplente: "var(--g-vermelho)",
  pago: "var(--g-verde)",
  contato: "var(--apagado)",
  oferta: "var(--g-azul)",
  promocao: "var(--g-azul)",
  aviso: "var(--g-azul)",
  lembrete: "var(--g-azul)",
  reativacao: "var(--g-azul)",
  outro: "var(--g-azul)",
};

export function Interruptor({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      onClick={() => onChange(!ligado)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${ligado ? "bg-[var(--g-verde)]" : "bg-borda"}`}
    >
      <span className={`absolute top-0.5 left-0.5 size-[27px] rounded-full bg-white shadow-md transition-transform duration-200 ${ligado ? "translate-x-5" : ""}`} />
    </button>
  );
}

/** Tela sem dados: ilustração no estilo editorial (caixa vazia, por padrão) */
export function Vazio({ ilustracao, titulo, texto, acao }: { icone?: React.ReactNode; ilustracao?: React.ReactNode; titulo: string; texto: string; acao?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-6 w-44">{ilustracao ?? <CaixaVazia className="w-full" />}</div>
      <p className="text-lg font-medium tracking-tight">{titulo}</p>
      <p className="mt-1 max-w-sm text-sm text-suave">{texto}</p>
      {acao && <div className="mt-5">{acao}</div>}
    </div>
  );
}

/** Iniciais para os avatares */
export function Avatar({ nome, className = "" }: { nome: string; className?: string }) {
  const partes = nome.trim().split(/\s+/);
  const ini = ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
  let h = 0;
  for (const ch of nome) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (
    <span
      className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white ${className}`}
      style={{ background: `hsl(${h} 45% 50%)` }}
      title={nome}
    >
      {ini}
    </span>
  );
}
