"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Building2, Camera, Check, CreditCard, LogOut, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { Cabecalho, Cartao } from "@/components/ui";
import { FotoUsuario } from "@/components/Shell";
import { useApp } from "@/lib/store";
import { MARCA } from "@/lib/marca";
import { formatarData, normalizarTelefone, formatarTelefone } from "@/lib/formato";

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

/** Reduz a foto para 256 px (quadrada) para não pesar no armazenamento do navegador */
function reduzirFoto(arquivo: File): Promise<string> {
  return new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => {
      const lado = 256;
      const c = document.createElement("canvas");
      c.width = c.height = lado;
      const menor = Math.min(img.width, img.height);
      c.getContext("2d")!.drawImage(img, (img.width - menor) / 2, (img.height - menor) / 2, menor, menor, 0, 0, lado, lado);
      URL.revokeObjectURL(img.src);
      ok(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = falha;
    img.src = URL.createObjectURL(arquivo);
  });
}

export default function Perfil() {
  const router = useRouter();
  const { usuario, setUsuario, config, setConfig, sair, apagarConta, clientes, envios } = useApp();
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [telefone, setTelefone] = useState(usuario?.telefone ? formatarTelefone(usuario.telefone) : "");
  const [salvo, setSalvo] = useState("");
  const arquivo = useRef<HTMLInputElement>(null);

  if (!usuario) return null;

  function avisar(texto: string) {
    setSalvo(texto);
    setTimeout(() => setSalvo(""), 1600);
  }

  async function trocarFoto(f?: File) {
    if (!f || !f.type.startsWith("image/")) return;
    setUsuario({ foto: await reduzirFoto(f) });
    avisar("Foto atualizada");
  }

  const emailErrado = email.trim() !== "" && !emailValido(email);
  const telErrado = telefone.trim() !== "" && !normalizarTelefone(telefone);

  return (
    <>
      <Cabecalho
        titulo="Meu perfil"
        descricao="Seus dados, a empresa que aparece nas mensagens e o seu plano. As mudanças são salvas na hora."
        acoes={salvo && <span className="entrar flex items-center gap-1.5 rounded-full bg-sucesso-clara px-3 py-1.5 text-sm text-sucesso"><Check className="size-4" /> {salvo}</span>}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* ---------- dados pessoais ---------- */}
        <Cartao titulo="Seus dados" icone={UserRound}>
          <div className="mb-6 flex flex-wrap items-center gap-5">
            <div className="relative">
              <FotoUsuario usuario={usuario} className="size-20 text-xl" />
              <button
                onClick={() => arquivo.current?.click()}
                className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full bg-primaria text-white ring-4 ring-[var(--superficie)]"
                aria-label="Trocar foto"
              >
                <Camera className="size-4" />
              </button>
              <input ref={arquivo} type="file" accept="image/*" className="hidden" onChange={(e) => trocarFoto(e.target.files?.[0])} />
            </div>
            <div>
              <p className="text-xl font-medium tracking-tight">{usuario.nome}</p>
              <p className="text-sm text-suave">Conta criada em {formatarData(usuario.criadoEm.slice(0, 10))}</p>
              {usuario.foto && (
                <button className="mt-1 text-xs text-suave underline hover:text-texto" onClick={() => setUsuario({ foto: undefined })}>
                  Remover foto
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="rotulo" htmlFor="p-nome">Nome</label>
              <input id="p-nome" className="campo" value={usuario.nome} onChange={(e) => setUsuario({ nome: e.target.value })} onBlur={() => avisar("Salvo")} />
            </div>
            <div>
              <label className="rotulo" htmlFor="p-cargo">Cargo</label>
              <input id="p-cargo" className="campo" placeholder="Ex.: dona, financeiro, vendas" value={usuario.cargo ?? ""} onChange={(e) => setUsuario({ cargo: e.target.value })} onBlur={() => avisar("Salvo")} />
            </div>
            <div>
              <label className="rotulo" htmlFor="p-email">E-mail (usado para entrar)</label>
              <input
                id="p-email"
                type="email"
                className={`campo ${emailErrado ? "border-perigo" : ""}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailValido(e.target.value)) setUsuario({ email: e.target.value.trim().toLowerCase() });
                }}
                onBlur={() => !emailErrado && avisar("Salvo")}
              />
              {emailErrado && <p className="mt-1 text-xs text-perigo">E-mail inválido. O anterior continua valendo.</p>}
            </div>
            <div>
              <label className="rotulo" htmlFor="p-tel">WhatsApp pessoal</label>
              <input
                id="p-tel"
                className={`campo ${telErrado ? "border-perigo" : ""}`}
                placeholder="(85) 99999-9999"
                value={telefone}
                onChange={(e) => {
                  setTelefone(e.target.value);
                  const n = normalizarTelefone(e.target.value);
                  setUsuario({ telefone: n ?? undefined });
                }}
                onBlur={() => !telErrado && avisar("Salvo")}
              />
              {telErrado && <p className="mt-1 text-xs text-perigo">Número incompleto.</p>}
            </div>
          </div>
        </Cartao>

        <div className="space-y-4">
          {/* ---------- empresa ---------- */}
          <Cartao titulo="Empresa" icone={Building2}>
            <label className="rotulo" htmlFor="p-empresa">Nome da empresa</label>
            <input id="p-empresa" className="campo" value={config.empresa} onChange={(e) => setConfig({ empresa: e.target.value })} onBlur={() => avisar("Salvo")} />
            <p className="mt-2 text-xs text-suave">
              Aparece nas mensagens no lugar de <code className="font-mono">{"{empresa}"}</code>.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-cartao-2 p-3">
                <p className="text-2xl font-medium tabular-nums">{clientes.length}</p>
                <p className="text-xs text-suave">contatos</p>
              </div>
              <div className="rounded-2xl bg-cartao-2 p-3">
                <p className="text-2xl font-medium tabular-nums">{envios.length}</p>
                <p className="text-xs text-suave">mensagens no histórico</p>
              </div>
            </div>
          </Cartao>

          {/* ---------- plano ---------- */}
          <Cartao titulo="Plano" icone={CreditCard}>
            <div className="flex items-baseline justify-between">
              <p className="text-lg font-medium">Plano {MARCA.plano}</p>
              <p className="text-lg font-medium">{MARCA.preco}</p>
            </div>
            <p className="mt-2 text-sm text-suave">Cobrança e pagamento ainda não estão ligados neste protótipo.</p>
          </Cartao>
        </div>

        {/* ---------- sessão ---------- */}
        <Cartao titulo="Sessão e dados" icone={ShieldCheck} className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium">Sair da conta</p>
              <p className="text-sm text-suave">Os seus contatos, mensagens e configurações continuam salvos para quando você entrar de novo.</p>
            </div>
            <button
              className="btn-secundario"
              onClick={() => {
                sair();
                router.push("/entrar");
              }}
            >
              <LogOut className="size-4" /> Sair da conta
            </button>
          </div>
          <div className="my-5 h-px bg-borda" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium text-perigo">Apagar conta e dados</p>
              <p className="text-sm text-suave">Apaga a conta, os contatos, as campanhas, o histórico e as integrações deste navegador. Não dá para desfazer.</p>
            </div>
            <button
              className="btn-perigo"
              onClick={() => {
                if (!confirm("Apagar a conta e todos os dados deste navegador? Isso não pode ser desfeito.")) return;
                apagarConta();
                router.push("/entrar");
              }}
            >
              <Trash2 className="size-4" /> Apagar tudo
            </button>
          </div>
        </Cartao>
      </div>
    </>
  );
}
