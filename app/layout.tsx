import type { Metadata } from "next";
import { Suspense } from "react";
import NavigationLoader from "./components/navigation-loader";
import "./globals.css";
import "./auth.css";
import "./brand-refresh.css";

export const metadata: Metadata = {
  title: "+VENDAS | Business, Creativity & Technology",
  description: "Estratégia, criatividade e tecnologia para marcas e negócios em evolução.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body><Suspense fallback={null}><NavigationLoader /></Suspense>{children}</body></html>;
}
