"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, History, LayoutGrid, LogOut, Menu, MessageSquareText, Plug, QrCode, Send, ShieldAlert, UserRound, Users, X } from "lucide-react";
import { MARCA } from "@/lib/marca";
import { useApp, useMotor } from "@/lib/store";
import type { Usuario } from "@/lib/tipos";
import { MotorDisparo } from "./MotorDisparo";
import { Avatar } from "./ui";

const ITENS = [
  { href: "/painel", rotulo: "Painel", icone: LayoutGrid },
  // "Importar" fica dentro de Contatos (botão "Importar planilha")
  { href: "/clientes", rotulo: "Contatos", icone: Users, tambem: ["/importar"] },
  { href: "/mensagens", rotulo: "Mensagens", icone: MessageSquareText },
  { href: "/agendamento", rotulo: "Agendamento", icone: CalendarDays },
  { href: "/historico", rotulo: "Histórico", icone: History },
  { href: "/conexao", rotulo: "Conexão", icone: QrCode },
  { href: "/integracoes", rotulo: "Integrações", icone: Plug },
];
const TAMBEM: Record<string, string[]> = Object.fromEntries(ITENS.map((i) => [i.href, i.tambem ?? []]));

/**
 * Símbolo do ECOOA: balão de conversa com dois olhos.
 * O "oo" do nome vira o rosto. Mesmo desenho de src/app/icon.svg.
 */
export function SimboloMarca({ className = "size-8", claro = false }: { className?: string; claro?: boolean }) {
  // balão em forma de nuvem (círculos somados + pontinha de fala), com dois olhos.
  // versão clara (sobre fundo azul): nuvem branca, olhos em azul
  const balao = claro ? "#fff" : "var(--g-azul)";
  const olho = claro ? "var(--g-azul)" : "#fff";
  const pupila = claro ? "#fff" : "#1d1d1f";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <g fill={balao}>
        <circle cx="19" cy="37" r="12" />
        <circle cx="29" cy="26" r="14.5" />
        <circle cx="43" cy="25" r="13.5" />
        <circle cx="50" cy="37" r="11" />
        <circle cx="34" cy="40" r="12" />
        <path d="M17 45c-1 5-3 8.5-6 11.5 6.5.4 12.5-2.4 16.5-7.5Z" stroke={balao} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      <circle cx="27" cy="34" r="6" fill={olho} />
      <circle cx="42" cy="34" r="6" fill={olho} />
      <circle cx="28.7" cy="35" r="2.5" fill={pupila} />
      <circle cx="43.7" cy="35" r="2.5" fill={pupila} />
    </svg>
  );
}

/** Logo completa: símbolo + "ecooa" com o "oo" em azul (ou tudo branco na versão clara) */
export function Logo({ href = "/painel", claro = false }: { href?: string; claro?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2 ${claro ? "text-white" : ""}`} aria-label={MARCA.nome}>
      <SimboloMarca className="size-8" claro={claro} />
      <span className="font-marca text-[27px] leading-none tracking-[-0.02em]" aria-hidden>
        ec<span className={claro ? "text-white/60" : "text-primaria"}>oo</span>a
      </span>
    </Link>
  );
}

function useAtivo() {
  const caminho = usePathname();
  return (href: string) => (href === "/" ? caminho === "/" : [href, ...(TAMBEM[href] ?? [])].some((h) => caminho.startsWith(h)));
}

/** Foto do usuário ou as iniciais */
export function FotoUsuario({ usuario, className = "size-10" }: { usuario: Usuario | null; className?: string }) {
  if (usuario?.foto) return <img src={usuario.foto} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />;
  return <Avatar nome={usuario?.nome || "?"} className={`text-xs ${className}`} />;
}

/** Menu que abre ao clicar na foto: perfil e sair. "lateral" abre para a direita (barra lateral). */
export function MenuConta({ lado = "baixo" }: { lado?: "baixo" | "lateral" }) {
  const router = useRouter();
  const usuario = useApp((s) => s.usuario);
  const sair = useApp((s) => s.sair);
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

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
      <button onClick={() => setAberto((v) => !v)} className="block rounded-full transition-transform active:scale-95" aria-label="Menu da conta" aria-expanded={aberto}>
        <FotoUsuario usuario={usuario} />
      </button>
      {aberto && (
        <div
          className={`entrar absolute z-50 w-64 rounded-2xl bg-white p-2 shadow-[0_0_0_1px_var(--borda),0_20px_50px_-20px_rgba(0,0,0,0.35)] ${
            lado === "lateral" ? "bottom-0 left-14" : "top-12 right-0"
          }`}
        >
          <div className="flex items-center gap-3 px-2.5 py-2.5">
            <FotoUsuario usuario={usuario} className="size-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{usuario?.nome}</p>
              <p className="truncate text-xs text-suave">{usuario?.email}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-borda" />
          <Link href="/perfil" onClick={() => setAberto(false)} className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm hover:bg-cartao-2">
            <UserRound className="size-4" /> Meu perfil
          </Link>
          <Link href="/integracoes" onClick={() => setAberto(false)} className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm hover:bg-cartao-2">
            <Plug className="size-4" /> Integrações
          </Link>
          <Link href="/conexao#termos" onClick={() => setAberto(false)} className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm hover:bg-cartao-2">
            <ShieldAlert className="size-4" /> Termos de uso
          </Link>
          <div className="my-1 h-px bg-borda" />
          <button
            onClick={() => {
              sair();
              router.push("/entrar");
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-perigo hover:bg-perigo-clara"
          >
            <LogOut className="size-4" /> Sair da conta
          </button>
        </div>
      )}
    </div>
  );
}

// telas com layout próprio, sem o menu do sistema e sem exigir login
const SEM_MENU = ["/", "/entrar"];

export function Shell({ children }: { children: React.ReactNode }) {
  const [montado, setMontado] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const caminho = usePathname();
  const router = useRouter();
  const ativo = useAtivo();
  const conexao = useApp((s) => s.conexao.status);
  const empresa = useApp((s) => s.config.empresa);
  const logado = useApp((s) => s.logado);
  const sair = useApp((s) => s.sair);
  const rodando = useMotor((s) => s.rodando);
  const livre = SEM_MENU.includes(caminho);
  useEffect(() => setMontado(true), []);

  // sem login, as telas do sistema mandam para a tela de entrada
  useEffect(() => {
    if (montado && !logado && !livre) router.replace(`/entrar?voltar=${encodeURIComponent(caminho + window.location.search)}`);
  }, [montado, logado, livre, caminho, router]);

  if (livre) return <>{children}</>;

  return (
    <div className="min-h-dvh bg-fundo lg:pl-[88px]">
      {/* ---------- barra lateral só com ícones (computador), como no vídeo de referência ---------- */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[88px] flex-col items-center border-r border-borda bg-white py-7 lg:flex">
        <Link href="/painel" aria-label={MARCA.nome} title={MARCA.nome}>
          <SimboloMarca className="size-11" />
        </Link>
        <nav className="my-auto flex flex-col items-center gap-2">
          {ITENS.map(({ href, rotulo, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              aria-label={rotulo}
              className={`group relative grid size-12 place-items-center rounded-2xl transition-colors ${
                ativo(href) ? "bg-contraste text-contraste-texto" : "text-suave hover:bg-fundo hover:text-texto"
              }`}
            >
              <Icone className="size-[21px]" strokeWidth={ativo(href) ? 2.2 : 1.9} />
              {href === "/painel" && rodando && <span className="pulsar absolute top-2 right-2 size-2 rounded-full bg-primaria ring-2 ring-white" />}
              {href === "/conexao" && (
                <span className={`absolute top-2 right-2 size-2 rounded-full ring-2 ring-white ${conexao === "conectado" ? "bg-[var(--g-verde)]" : "bg-[var(--g-vermelho)]"}`} />
              )}
              {/* nome ao passar o mouse */}
              <span className="pointer-events-none absolute left-full ml-3 rounded-lg bg-contraste px-2.5 py-1 text-xs font-medium whitespace-nowrap text-contraste-texto opacity-0 transition-opacity group-hover:opacity-100">
                {rotulo}
              </span>
            </Link>
          ))}
        </nav>
        <MenuConta lado="lateral" />
      </aside>

      {/* ---------- barra superior (celular e tablet) ---------- */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-borda bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <Link href="/conexao" className="btn-redondo relative" aria-label="Conexão">
            <QrCode className="size-[17px]" />
            <span className={`absolute top-2 right-2 size-2 rounded-full ring-2 ring-white ${conexao === "conectado" ? "bg-[var(--g-verde)]" : "bg-[var(--g-vermelho)]"}`} />
          </Link>
          <button className="btn-redondo" onClick={() => setMenuAberto(true)} aria-label="Abrir menu">
            <Menu className="size-[18px]" />
          </button>
        </div>
      </header>

      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col">

        {menuAberto && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMenuAberto(false)} />
            <div className="entrar absolute inset-x-3 top-3 rounded-3xl bg-cartao p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <Logo />
                <button className="btn-redondo" onClick={() => setMenuAberto(false)} aria-label="Fechar menu">
                  <X className="size-[18px]" />
                </button>
              </div>
              <nav className="grid grid-cols-2 gap-1.5">
                {ITENS.map(({ href, rotulo, icone: Icone }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuAberto(false)}
                    className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm ${ativo(href) ? "bg-contraste font-medium text-contraste-texto" : "bg-cartao"}`}
                  >
                    <Icone className="size-4" strokeWidth={2} />
                    {rotulo}
                  </Link>
                ))}
              </nav>
              <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-borda pt-3">
                <Link href="/perfil" onClick={() => setMenuAberto(false)} className="flex items-center gap-2.5 rounded-2xl bg-cartao px-4 py-3 text-sm">
                  <UserRound className="size-4" /> Meu perfil
                </Link>
                <button
                  onClick={() => {
                    setMenuAberto(false);
                    sair();
                    router.push("/entrar");
                  }}
                  className="flex items-center gap-2.5 rounded-2xl bg-perigo-clara px-4 py-3 text-sm text-perigo"
                >
                  <LogOut className="size-4" /> Sair
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 pt-6 pb-8 sm:px-8 lg:px-10 lg:pt-10">
          {montado && logado ? children : <div className="h-14 w-60 rounded-2xl bg-borda/60" />}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 px-4 pb-6 text-xs text-suave sm:px-8 lg:px-10">
          <Link href="/conexao#termos" className="flex items-center gap-1.5 hover:text-texto">
            <ShieldAlert className="size-3.5" /> Conexão não oficial com o WhatsApp. Ver termos de uso.
          </Link>
          <span>
            {empresa} · Plano {MARCA.plano} · {MARCA.preco}
          </span>
        </footer>
      </div>
      {montado && <MotorDisparo />}
    </div>
  );
}
