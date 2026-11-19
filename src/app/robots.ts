import type { MetadataRoute } from "next";
import { MARCA } from "@/lib/marca";

/** Gera /robots.txt: libera a landing, bloqueia as telas do sistema e indica o sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/painel", "/clientes", "/importar", "/mensagens", "/agendamento", "/historico", "/conexao", "/integracoes", "/perfil", "/entrar", "/api/"],
    },
    sitemap: `${MARCA.site}/sitemap.xml`,
  };
}
