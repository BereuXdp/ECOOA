"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CONFIG_PADRAO, INTEGRACOES_PADRAO } from "./padrao";
import { campanhasExemplo, clientesExemplo, historicoExemplo } from "./exemplo";
import type { Campanha, Cliente, Conexao, Config, Envio, Integracoes, Usuario } from "./tipos";
import type { ItemFila } from "./regras";

interface Estado {
  clientes: Cliente[];
  envios: Envio[];
  config: Config;
  conexao: Conexao;
  integracoes: Integracoes;
  /** Conta (protótipo: fica só neste navegador; a senha não é guardada) */
  usuario: Usuario | null;
  logado: boolean;

  entrar: (u?: Usuario) => void;
  sair: () => void;
  setUsuario: (p: Partial<Usuario>) => void;
  apagarConta: () => void;

  salvarCampanha: (c: Campanha) => void;
  removerCampanha: (id: string) => void;
  setIntegracoes: (fn: (i: Integracoes) => Integracoes) => void;

  setClientes: (c: Cliente[]) => void;
  adicionarClientes: (c: Cliente[]) => void;
  removerCliente: (id: string) => void;
  setConfig: (parcial: Partial<Config>) => void;
  setConexao: (parcial: Partial<Conexao>) => void;
  registrarEnvio: (e: Envio) => void;
  marcarRespondeu: (id: string) => void;
  carregarExemplo: () => void;
  limparTudo: () => void;
}

export const useApp = create<Estado>()(
  persist(
    (set) => ({
      clientes: [],
      envios: [],
      config: CONFIG_PADRAO,
      conexao: { status: "desconectado", termosAceitos: false },
      integracoes: INTEGRACOES_PADRAO,
      usuario: null,
      logado: false,

      entrar: (u) => set((s) => ({ usuario: u ?? s.usuario, logado: true })),
      sair: () => {
        useMotor.getState().cancelar(); // para qualquer disparo em andamento
        set({ logado: false });
      },
      setUsuario: (p) => set((s) => (s.usuario ? { usuario: { ...s.usuario, ...p } } : {})),
      apagarConta: () => {
        useMotor.getState().cancelar();
        set({
          usuario: null,
          logado: false,
          clientes: [],
          envios: [],
          config: CONFIG_PADRAO,
          integracoes: INTEGRACOES_PADRAO,
          conexao: { status: "desconectado", termosAceitos: false },
        });
      },

      salvarCampanha: (camp) =>
        set((s) => {
          const lista = s.config.campanhas ?? [];
          const existe = lista.some((c) => c.id === camp.id);
          return { config: { ...s.config, campanhas: existe ? lista.map((c) => (c.id === camp.id ? camp : c)) : [...lista, camp] } };
        }),
      removerCampanha: (id) => set((s) => ({ config: { ...s.config, campanhas: (s.config.campanhas ?? []).filter((c) => c.id !== id) } })),
      setIntegracoes: (fn) => set((s) => ({ integracoes: fn(s.integracoes) })),

      setClientes: (clientes) => set({ clientes }),
      adicionarClientes: (novos) =>
        set((s) => {
          // mesmo telefone = mesmo contato: atualiza em vez de duplicar
          const mapa = new Map(s.clientes.map((c) => [c.telefone, c]));
          for (const n of novos) mapa.set(n.telefone, { ...mapa.get(n.telefone), ...n });
          return { clientes: [...mapa.values()] };
        }),
      removerCliente: (id) => set((s) => ({ clientes: s.clientes.filter((c) => c.id !== id) })),
      setConfig: (p) => set((s) => ({ config: { ...s.config, ...p } })),
      setConexao: (p) => set((s) => ({ conexao: { ...s.conexao, ...p } })),
      registrarEnvio: (e) => set((s) => ({ envios: [e, ...s.envios].slice(0, 5000) })),
      marcarRespondeu: (id) => set((s) => ({ envios: s.envios.map((e) => (e.id === id ? { ...e, respondeu: true } : e)) })),
      carregarExemplo: () => {
        const clientes = clientesExemplo();
        set((s) => ({
          clientes,
          envios: historicoExemplo(clientes),
          config: { ...s.config, campanhas: s.config.campanhas?.length ? s.config.campanhas : campanhasExemplo() },
        }));
      },
      limparTudo: () => set({ clientes: [], envios: [] }),
    }),
    {
      // nome antigo da chave mantido para não perder os dados de quem já usa o protótipo
      name: "cobranca-zap-v1",
      // dados salvos antes de existirem campanhas/integrações ganham os valores padrão;
      // o que sobrou da antiga cobrança automática (regras, modelos, boleto do contato) é descartado
      merge: (salvo, atual) => {
        const s = (salvo ?? {}) as Partial<Estado>;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { regras, modelos, diasAntes, ...cfg } = (s.config ?? {}) as Config & Record<string, unknown>;
        return {
          ...atual,
          ...s,
          clientes: (s.clientes ?? []).map(({ id, nome, telefone, link }) => ({ id, nome, telefone, link })),
          config: {
            ...atual.config,
            ...cfg,
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            campanhas: (cfg.campanhas ?? []).map(({ publico, ...c }: Campanha & { publico?: unknown }) => c),
          },
          integracoes: { ...atual.integracoes, ...s.integracoes },
        };
      },
    }
  )
);

// Estado do disparo em andamento (não fica salvo: recarregar a página para o disparo)
interface Motor {
  rodando: boolean;
  fila: ItemFila[];
  total: number;
  proximoEm: number | null; // timestamp
  iniciar: (fila: ItemFila[]) => void;
  pausar: () => void;
  retomar: () => void;
  cancelar: () => void;
  tirarPrimeiro: () => void;
  setProximo: (t: number | null) => void;
}

export const useMotor = create<Motor>()((set) => ({
  rodando: false,
  fila: [],
  total: 0,
  proximoEm: null,
  iniciar: (fila) => set({ fila, total: fila.length, rodando: fila.length > 0, proximoEm: null }),
  pausar: () => set({ rodando: false, proximoEm: null }),
  retomar: () => set((s) => ({ rodando: s.fila.length > 0 })),
  cancelar: () => set({ rodando: false, fila: [], total: 0, proximoEm: null }),
  tirarPrimeiro: () =>
    set((s) => {
      const fila = s.fila.slice(1);
      return { fila, rodando: s.rodando && fila.length > 0, proximoEm: null };
    }),
  setProximo: (proximoEm) => set({ proximoEm }),
}));

/** Na simulação, 1 segundo configurado vira 1/VELOCIDADE segundos, para dar para ver acontecendo. */
export const VELOCIDADE_SIMULACAO = 20;
