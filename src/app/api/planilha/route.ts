import { NextResponse } from "next/server";

// Busca a planilha do Google pelo servidor (o navegador bloqueia por CORS).
// Só aceita links de exportação do docs.google.com.
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url") ?? "";
  let alvo: URL;
  try {
    alvo = new URL(url);
  } catch {
    return NextResponse.json({ erro: "Link inválido" }, { status: 400 });
  }
  if (alvo.protocol !== "https:" || alvo.hostname !== "docs.google.com" || !alvo.pathname.startsWith("/spreadsheets/d/")) {
    return NextResponse.json({ erro: "Use um link do Google Planilhas" }, { status: 400 });
  }
  const r = await fetch(alvo, { redirect: "follow", cache: "no-store" });
  const tipo = r.headers.get("content-type") ?? "";
  if (!r.ok || tipo.includes("text/html")) {
    return NextResponse.json(
      { erro: "Não consegui abrir a planilha. Compartilhe como “Qualquer pessoa com o link pode ver”." },
      { status: 400 }
    );
  }
  return new NextResponse(await r.text(), { headers: { "content-type": "text/csv; charset=utf-8" } });
}
