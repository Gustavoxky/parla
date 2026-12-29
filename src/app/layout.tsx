import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "@xyflow/react/dist/base.css";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Parla! Mapa da fluência em quatro idiomas",
  description: "Mapa mental com 50 missões faladas, incluindo software e IA, e as palavras mais usadas do A1 ao C2 para falar italiano, inglês, alemão e francês.",
};

export const viewport: Viewport = { themeColor: "#111213", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
