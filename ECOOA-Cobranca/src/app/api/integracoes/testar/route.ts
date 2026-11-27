import { NextResponse } from "next/server";

/**
 * Testa integrações pelo servidor (o navegador bloquearia por CORS):
 * - tipo "evolution": consulta o estado da instância na Evolution API
 * - tipo "webhook": envia um evento de teste para a URL informada
 */
export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => ({}))) as Record<string, string>;

  let alvo: URL;
  try {
    alvo = new URL(corpo.url ?? "");
    if (alvo.protocol !== "https:" && alvo.protocol !== "http:") throw new Error();
  } catch {
    return NextResponse.json({ ok: false, mensagem: "URL inválida. Use o endereço completo, com https://" });
  }

  const sinal = AbortSignal.timeout(8000);
  try {
    if (corpo.tipo === "evolution") {
      if (!corpo.instancia || !corpo.apiKey) return NextResponse.json({ ok: false, mensagem: "Preencha a API key e o nome da instância." });
      const base = alvo.toString().replace(/\/+$/, "");
      const r = await fetch(`${base}/instance/connectionState/${encodeURIComponent(corpo.instancia)}`, {
        headers: { apikey: corpo.apiKey },
        signal: sinal,
        cache: "no-store",
      });
      if (r.status === 401 || r.status === 403) return NextResponse.json({ ok: false, mensagem: "O servidor recusou a API key." });
      if (r.status === 404) return NextResponse.json({ ok: false, mensagem: "Instância não encontrada nesse servidor." });
      if (!r.ok) return NextResponse.json({ ok: false, mensagem: `O servidor respondeu com erro ${r.status}.` });
      const dados = (await r.json().catch(() => null)) as { instance?: { state?: string } } | null;
      const estado = dados?.instance?.state;
      if (!estado) return NextResponse.json({ ok: false, mensagem: "O servidor respondeu, mas não parece ser uma Evolution API." });
      const nomes: Record<string, string> = { open: "conectada ao WhatsApp", connecting: "conectando (leia o QR code)", close: "desconectada do WhatsApp" };
      return NextResponse.json({ ok: true, estado, mensagem: `Servidor encontrado. Instância ${nomes[estado] ?? estado}.` });
    }

    if (corpo.tipo === "webhook") {
      const r = await fetch(alvo, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          evento: "teste",
          enviadoEm: new Date().toISOString(),
          dados: { contato: "Maria Aparecida", telefone: "5585999999999", tipo: "a_vencer", status: "enviada" },
        }),
        signal: sinal,
      });
      return NextResponse.json({ ok: r.ok, mensagem: r.ok ? `Evento de teste entregue (resposta ${r.status}).` : `A URL respondeu com erro ${r.status}.` });
    }

    return NextResponse.json({ ok: false, mensagem: "Tipo de teste desconhecido." });
  } catch (e) {
    const tempo = e instanceof Error && e.name === "TimeoutError";
    return NextResponse.json({ ok: false, mensagem: tempo ? "O servidor demorou demais para responder." : "Não consegui chegar no servidor. Confira o endereço." });
  }
}
