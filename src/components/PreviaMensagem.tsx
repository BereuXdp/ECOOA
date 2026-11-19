import { CheckCheck, ChevronLeft, Mic, Paperclip, Phone, Video } from "lucide-react";

/** Transforma *negrito* e _itálico_ como o WhatsApp mostra, e deixa links clicáveis */
function formatar(texto: string) {
  const partes = texto.split(/(\*[^*\n]+\*|_[^_\n]+_|https?:\/\/\S+)/g);
  return partes.map((p, i) => {
    if (/^\*[^*]+\*$/.test(p)) return <b key={i}>{p.slice(1, -1)}</b>;
    if (/^_[^_]+_$/.test(p)) return <i key={i}>{p.slice(1, -1)}</i>;
    if (/^https?:\/\//.test(p)) return <span key={i} className="break-all text-[#007aff] underline">{p}</span>;
    return p;
  });
}

/**
 * Prévia da conversa num celular. Proporção de telefone (9:19.5), com cabeçalho,
 * área de conversa e barra de digitação. Cores fixas: fica igual dentro ou fora dos cartões escuros.
 */
export function PreviaMensagem({ texto, contato, className = "" }: { texto: string; contato: string; className?: string }) {
  const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return (
    <div className={`mx-auto w-full max-w-[320px] ${className}`}>
      {/* corpo do celular */}
      <div className="rounded-[44px] bg-[#0b0b0d] p-[9px] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_30px_60px_-25px_rgba(0,0,0,0.6)]">
        <div className="relative flex aspect-[9/19.5] flex-col overflow-hidden rounded-[36px] bg-[#efeae2] text-[#1d1d1f]">
          {/* barra de status com a ilha */}
          <div className="relative flex h-9 shrink-0 items-center justify-between bg-[#f6f6f6] px-6 text-[11px] font-semibold">
            <span>{hora}</span>
            <span className="absolute top-2 left-1/2 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-[#0b0b0d]" />
            <span className="flex items-center gap-1">
              <span className="flex items-end gap-[2px]">
                {[4, 6, 8, 10].map((h) => (
                  <span key={h} className="w-[3px] rounded-[1px] bg-current" style={{ height: h }} />
                ))}
              </span>
              <span className="ml-1 h-[10px] w-[20px] rounded-[3px] border border-current p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>

          {/* cabeçalho da conversa */}
          <div className="flex shrink-0 items-center gap-2 border-b border-black/5 bg-[#f6f6f6] px-2.5 pb-2.5">
            <ChevronLeft className="size-5 text-[#007aff]" />
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#007aff] text-sm font-semibold text-white">{contato.slice(0, 1).toUpperCase()}</div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px] font-semibold">{contato}</p>
              <p className="text-[10.5px] text-[#6e6e73]">conta comercial</p>
            </div>
            <Video className="size-[18px] text-[#007aff]" />
            <Phone className="ml-2.5 size-4 text-[#007aff]" />
          </div>

          {/* conversa */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pt-3 pb-2">
            <p className="mx-auto mb-3 w-fit rounded-md bg-white/80 px-2 py-0.5 text-[10.5px] text-[#6e6e73] shadow-sm">Hoje</p>
            <div className="mt-auto ml-auto max-w-[86%] rounded-2xl rounded-br-md bg-[#d9fdd3] px-3 pt-2 pb-1.5 text-[13px] leading-snug whitespace-pre-wrap shadow-sm">
              {formatar(texto || " ")}
              <span className="float-right mt-1.5 ml-3 flex items-center gap-1 text-[10px] text-[#6e6e73]">
                {hora} <CheckCheck className="size-3.5 text-[#007aff]" />
              </span>
            </div>
          </div>

          {/* barra de digitação */}
          <div className="flex shrink-0 items-center gap-2 bg-[#f6f6f6] px-2.5 pt-2 pb-5">
            <Paperclip className="size-[18px] text-[#007aff]" />
            <div className="h-8 flex-1 rounded-full border border-black/10 bg-white" />
            <Mic className="size-[18px] text-[#007aff]" />
          </div>
          {/* barra de início */}
          <span className="absolute bottom-1.5 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-black/80" />
        </div>
      </div>
    </div>
  );
}
