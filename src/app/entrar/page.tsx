"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Eye, EyeOff, FileSpreadsheet, Info, Lock, Mail, MessageSquareText, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { Logo } from "@/components/Shell";
import { PessoaDisparo } from "@/components/Ilustracoes";
import { useApp } from "@/lib/store";

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

/** Só aceita voltar para uma tela do próprio sistema */
function destino() {
  const v = new URLSearchParams(window.location.search).get("voltar");
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/entrar") ? v : "/painel";
}

/** 0 a 3: tamanho, números e mistura de letras/símbolos */
function forcaSenha(s: string) {
  if (s.length < 6) return 0;
  let f = 1;
  if (s.length >= 10) f++;
  if (/\d/.test(s) && /[a-zA-Z]/.test(s) && (/[A-Z]/.test(s) || /[^a-zA-Z0-9]/.test(s))) f++;
  return f;
}
const NOME_FORCA = ["Muito curta", "Fraca", "Boa", "Forte"];
const COR_FORCA = ["var(--apagado)", "var(--g-vermelho)", "var(--g-laranja)", "var(--g-verde)"];

const PONTOS = [
  { icone: FileSpreadsheet, titulo: "Traz a planilha", texto: "CSV, Excel ou Google Planilhas." },
  { icone: MessageSquareText, titulo: "Mensagem certa para cada um", texto: "Cobrança, oferta, aviso ou lembrete." },
  { icone: ShieldCheck, titulo: "Um envio por vez", texto: "Pausa e limite para proteger o número." },
];

// a conta fica no navegador: só desenha depois de ler o que está salvo
export default function Pagina() {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);
  return montado ? <Entrar /> : <div className="min-h-dvh bg-fundo" />;
}

function Campo({
  id,
  rotulo,
  icone: Icone,
  children,
  extra,
}: {
  id: string;
  rotulo: string;
  icone: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-sm font-medium" htmlFor={id}>
          {rotulo}
        </label>
        {extra}
      </div>
      <div className="relative">
        <Icone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-suave" />
        {children}
      </div>
    </div>
  );
}

function Entrar() {
  const router = useRouter();
  const { usuario, logado, entrar, setConfig, carregarExemplo, config } = useApp();
  const [modo, setModo] = useState<"entrar" | "criar">(usuario ? "entrar" : "criar");
  const [nome, setNome] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [ajudaSenha, setAjudaSenha] = useState(false);
  const forca = forcaSenha(senha);

  function entrarNaDemo() {
    entrar(usuario ?? { nome: "Conta de demonstração", email: "demo@ecooa.app", criadoEm: new Date().toISOString() });
    carregarExemplo();
    router.replace("/painel");
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("demo")) return entrarNaDemo();
    if (logado) router.replace(destino());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function trocarModo(m: "entrar" | "criar") {
    setModo(m);
    setErro("");
    setAjudaSenha(false);
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    if (modo === "criar" && nome.trim().length < 2) return setErro("Digite o seu nome.");
    if (!emailValido(email)) return setErro("Digite um e-mail válido.");
    if (senha.length < 6) return setErro("A senha precisa ter pelo menos 6 caracteres.");

    if (modo === "criar") {
      entrar({ nome: nome.trim(), email: email.trim().toLowerCase(), criadoEm: new Date().toISOString() });
      if (empresa.trim()) setConfig({ empresa: empresa.trim() });
    } else {
      if (!usuario) return setErro("Ainda não existe conta neste navegador. Crie a sua.");
      if (usuario.email.toLowerCase() !== email.trim().toLowerCase()) return setErro("Não encontrei esse e-mail neste navegador.");
      entrar();
    }
    router.replace(destino());
  }

  return (
    <div className="min-h-dvh bg-fundo p-3 sm:p-4">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-[1400px] gap-3 sm:min-h-[calc(100dvh-2rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-4">
        {/* ---------- painel azul da marca ---------- */}
        <aside className="azul-granulado relative flex flex-col overflow-hidden rounded-[28px] p-6 text-white sm:p-8 lg:rounded-[36px] lg:p-12">
          <div className="flex items-center justify-between">
            <Logo href="/" claro />
            <Link href="/" className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs backdrop-blur hover:bg-white/25">
              <ArrowLeft className="size-3.5" /> Voltar ao site
            </Link>
          </div>

          <div className="hidden flex-1 items-center justify-center py-6 lg:flex">
            <PessoaDisparo className="w-full max-w-[380px] [filter:brightness(0)_invert(1)]" />
          </div>

          <div className="mt-6 lg:mt-0">
            <p className="font-mono text-[11px] tracking-[0.35em] text-white/70 uppercase">Disparos · WhatsApp · Planilha</p>
            <p className="mt-3 text-3xl leading-[1.05] font-medium tracking-[-0.04em] sm:text-4xl lg:text-5xl">
              Fale uma vez.
              <br />
              Ecoa para todos.
            </p>
            <ul className="mt-8 hidden gap-3 lg:grid lg:grid-cols-3">
              {PONTOS.map(({ icone: Icone, titulo, texto }) => (
                <li key={titulo} className="rounded-2xl bg-white/12 p-4 backdrop-blur-sm">
                  <Icone className="mb-3 size-5" />
                  <p className="text-sm leading-snug font-medium">{titulo}</p>
                  <p className="mt-1 text-xs leading-snug text-white/70">{texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* ---------- formulário ---------- */}
        <main className="flex items-center justify-center px-2 py-8 sm:px-6 lg:py-12">
          <div key={modo} className="entrar w-full max-w-[400px]">
            <h1 className="text-[34px] leading-tight font-medium tracking-[-0.035em]">
              {modo === "criar" ? "Crie sua conta" : usuario ? `Olá de novo, ${usuario.nome.split(" ")[0]}` : "Bem-vindo de volta"}
            </h1>
            <p className="mt-2 text-sm text-suave">
              {modo === "criar" ? "Leva um minuto. Depois é só trazer a planilha." : "Entre para ver o painel e os seus disparos."}
            </p>

            {/* seletor entrar / criar */}
            <div className="mt-7 grid grid-cols-2 rounded-full bg-cartao-2 p-1 text-sm" role="tablist">
              {(["entrar", "criar"] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={modo === m}
                  onClick={() => trocarModo(m)}
                  className={`rounded-full py-2 font-medium transition-colors ${modo === m ? "bg-cartao text-texto shadow-sm" : "text-suave hover:text-texto"}`}
                >
                  {m === "entrar" ? "Entrar" : "Criar conta"}
                </button>
              ))}
            </div>

            <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
              {modo === "criar" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo id="nome" rotulo="Seu nome" icone={UserRound}>
                    <input id="nome" className="campo py-3 pl-10" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />
                  </Campo>
                  <Campo id="empresa" rotulo="Empresa" icone={Building2}>
                    <input id="empresa" className="campo py-3 pl-10" autoComplete="organization" placeholder={config.empresa} value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
                  </Campo>
                </div>
              )}

              <Campo id="email" rotulo="E-mail" icone={Mail}>
                <input id="email" type="email" className="campo py-3 pl-10" autoComplete="email" placeholder="voce@empresa.com.br" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Campo>

              <Campo
                id="senha"
                rotulo="Senha"
                icone={Lock}
                extra={
                  modo === "entrar" && (
                    <button type="button" className="text-xs text-primaria hover:underline" onClick={() => setAjudaSenha((v) => !v)}>
                      Esqueci a senha
                    </button>
                  )
                }
              >
                <input
                  id="senha"
                  type={verSenha ? "text" : "password"}
                  className="campo py-3 pr-11 pl-10"
                  autoComplete={modo === "criar" ? "new-password" : "current-password"}
                  placeholder="Pelo menos 6 caracteres"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
                <button type="button" className="absolute top-1/2 right-3.5 -translate-y-1/2 text-suave hover:text-texto" onClick={() => setVerSenha((v) => !v)} aria-label={verSenha ? "Esconder senha" : "Mostrar senha"}>
                  {verSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </Campo>

              {modo === "criar" && senha && (
                <div className="entrar flex items-center gap-3">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3].map((n) => (
                      <span key={n} className="h-1 flex-1 rounded-full transition-colors" style={{ background: forca >= n ? COR_FORCA[forca] : "var(--borda)" }} />
                    ))}
                  </div>
                  <span className="w-20 text-right text-xs" style={{ color: COR_FORCA[forca] }}>
                    {NOME_FORCA[forca]}
                  </span>
                </div>
              )}

              {ajudaSenha && (
                <p className="entrar rounded-xl bg-cartao-2 px-3 py-2.5 text-xs leading-relaxed text-suave">
                  Neste protótipo a senha não é guardada: entre com o seu e-mail e qualquer senha de 6 caracteres. A recuperação por e-mail chega junto com o servidor.
                </p>
              )}

              {erro && <p className="entrar rounded-xl bg-perigo-clara px-3 py-2.5 text-sm text-perigo">{erro}</p>}

              <button type="submit" className="btn-escuro w-full py-3.5 text-[15px]">
                {modo === "criar" ? "Criar conta" : "Entrar"} <ArrowRight className="size-4" />
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-suave">
              <span className="h-px flex-1 bg-borda" /> ou <span className="h-px flex-1 bg-borda" />
            </div>

            <button className="btn-secundario w-full py-3.5 text-[15px]" onClick={entrarNaDemo}>
              <Sparkles className="size-4 text-primaria" /> Ver a demonstração
            </button>
            <p className="mt-2 text-center text-xs text-suave">Entra com 15 contatos de exemplo, sem criar conta.</p>

            <p className="mt-8 flex gap-2 text-[11px] leading-relaxed text-suave">
              <Info className="mt-px size-3.5 shrink-0" />
              Protótipo: a conta fica só neste navegador e a senha não é guardada. O ECOOA usa conexão não oficial com o WhatsApp e não tem vínculo com a Meta.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
