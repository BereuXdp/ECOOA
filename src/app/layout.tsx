import type { Metadata } from "next";
import { Geist, Geist_Mono, Paytone_One } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { MARCA } from "@/lib/marca";

const fonte = Geist({ subsets: ["latin"], variable: "--fonte" });
const fonteMono = Geist_Mono({ subsets: ["latin"], variable: "--fonte-mono" });
// fonte da logo: pesada e arredondada (Paytone One, licença OFL, livre para uso comercial)
const fonteMarca = Paytone_One({ subsets: ["latin"], weight: "400", variable: "--fonte-marca" });

export const metadata: Metadata = {
  metadataBase: new URL(MARCA.site),
  title: `${MARCA.nome}: lembrete de boleto pelo seu WhatsApp, direto da planilha`,
  description:
    `Lembre o cliente do boleto antes de vencer e cobre quem atrasou, pelo WhatsApp do seu próprio número, a partir da sua planilha. Um envio por vez, com pausas para proteger o número. ${MARCA.preco}.`,
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fonte.variable} ${fonteMono.variable} ${fonteMarca.variable}`}>
      <body className="font-sans">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
