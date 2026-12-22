import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";

export const metadata: Metadata = { title: "+SALES OS | Marketing & Sales", description: "Plataforma de marketing, vendas e crescimento empresarial." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body>{children}</body></html>;
}
