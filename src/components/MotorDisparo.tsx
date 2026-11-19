"use client";

import { useEffect } from "react";
import { normalizarTelefone, novoId } from "@/lib/formato";
import { useApp, useMotor, VELOCIDADE_SIMULACAO } from "@/lib/store";

/**
 * Simula o disparo: envia um item da fila por vez, esperando um intervalo aleatório
 * entre o mínimo e o máximo configurados (proteção contra bloqueio do número).
 * Quando a Evolution API entrar, a troca é só no ponto marcado abaixo.
 */
export function MotorDisparo() {
  const rodando = useMotor((s) => s.rodando);
  const fila = useMotor((s) => s.fila);

  useEffect(() => {
    if (!rodando || fila.length === 0) return;
    const { config, conexao } = useApp.getState();
    if (conexao.status !== "conectado") {
      useMotor.getState().pausar();
      return;
    }
    const seg = config.intervaloMin + Math.random() * Math.max(0, config.intervaloMax - config.intervaloMin);
    const espera = (seg * 1000) / VELOCIDADE_SIMULACAO;
    useMotor.getState().setProximo(Date.now() + espera);

    const t = setTimeout(() => {
      const item = fila[0];
      // >>> aqui entra a chamada real à API do WhatsApp
      const telOk = normalizarTelefone(item.cliente.telefone);
      const semWhats = telOk && Math.random() < 0.04;
      const id = novoId();
      useApp.getState().registrarEnvio({
        id,
        clienteId: item.cliente.id,
        nome: item.cliente.nome,
        telefone: item.cliente.telefone,
        categoria: item.categoria,
        campanhaId: item.campanha?.id,
        vencimento: item.cliente.vencimento,
        texto: item.texto,
        data: new Date().toISOString(),
        status: telOk && !semWhats ? "enviada" : "falhou",
        erro: !telOk ? "Número inválido" : semWhats ? "Número sem WhatsApp" : undefined,
        respondeu: false,
      });
      // simula parte dos clientes respondendo alguns segundos depois
      if (telOk && !semWhats && Math.random() < 0.25) {
        setTimeout(() => useApp.getState().marcarRespondeu(id), 4000 + Math.random() * 10000);
      }
      useMotor.getState().tirarPrimeiro();
    }, espera);

    return () => clearTimeout(t);
  }, [rodando, fila]);

  return null;
}
