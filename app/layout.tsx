import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secom | Lagoa Serena",
  description: "Organização de pautas da Prefeitura de Lagoa Serena.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
