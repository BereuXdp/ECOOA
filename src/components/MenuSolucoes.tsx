"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Desenho } from "@/components/Ilustracoes";
import { MARCA } from "@/lib/marca";
import { linkPara, PROJETO, type Projeto } from "@/lib/produtos";

/** Produtos ECOOA (mesma lista nas landings do ECOOA e do ECOOA Cobrança) */
const PRODUTOS: { titulo: string; texto: string; projeto: Projeto; caminho: string }[] = [
  { titulo: "Disparo de mensagens", texto: "Ofertas, avisos e lembretes para a sua lista.", projeto: "ecooa", caminho: "/" },
  { titulo: "Campanhas", texto: "Promoções e lançamentos que vendem.", projeto: "ecooa", caminho: "/campanhas" },
  { titulo: "Cobrança", texto: "Lembrete e cobrança de boleto.", projeto: "cobranca", caminho: "/" },
];

/** Botão "Produtos" do topo das landings: leva para as outras landings, inclusive a do outro projeto */
export function MenuSolucoes() {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const caminhoAtual = usePathname();

  // fecha ao trocar de página
  useEffect(() => setAberto(false), [caminhoAtual]);

  // fecha com Esc ou clique fora
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls="menu-produtos"
        className={`flex items-center gap-1 text-sm transition-colors hover:text-primaria ${aberto ? "text-primaria" : ""}`}
      >
        Produtos <ChevronDown className={`size-4 transition-transform duration-200 ${aberto ? "rotate-180" : ""}`} />
      </button>

      {aberto && (
        <div
          id="menu-produtos"
          className="entrar fixed inset-x-4 top-20 z-50 overflow-hidden rounded-3xl bg-white sm:absolute sm:inset-x-auto sm:top-full sm:left-1/2 sm:mt-3 sm:w-[340px] sm:-translate-x-1/2 shadow-[0_0_0_1px_var(--borda),0_24px_60px_-28px_rgba(0,0,0,0.3)]"
        >
          {/* topo do menu: o passarinho triangular pulando */}
          <div className="flex items-center gap-4 bg-primaria-clara px-6 pt-5 pb-4">
            <Desenho nome="passaro-feliz" className="passaro-vivo h-24 w-auto shrink-0" />
            <div>
              <p className="font-marca text-lg leading-tight font-semibold">Produtos ECOOA</p>
              <p className="mt-1 text-sm text-suave">Fale uma vez. Ecoa para todos.</p>
            </div>
          </div>
          <ul className="p-3">
            {PRODUTOS.map((p) => {
              const atual = p.projeto === PROJETO && p.caminho === caminhoAtual;
              return (
                <li key={p.titulo}>
                  <Link
                    href={linkPara(p.projeto, p.caminho)}
                    onClick={() => setAberto(false)}
                    aria-current={atual ? "page" : undefined}
                    className={`block rounded-2xl px-4 py-3 transition-colors hover:bg-fundo ${atual ? "bg-primaria-clara" : ""}`}
                  >
                    <span className={`block font-medium ${atual ? "text-primaria" : ""}`}>{p.titulo}</span>
                    <span className="mt-0.5 block text-sm text-suave">{p.texto}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <a href={`mailto:${MARCA.email}`} className="flex items-center justify-between border-t border-borda bg-fundo px-7 py-4 text-sm font-medium transition-colors hover:text-primaria">
            Fale com o nosso time <ArrowRight className="size-4" />
          </a>
        </div>
      )}
    </div>
  );
}
