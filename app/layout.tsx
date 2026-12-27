import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import "./brand-refresh.css";
import "./navy-motion.css";
import "./workspace-navigation.css";
import "./obsidian-orange.css";
import "./product-polish.css";
import PageTransition from "./components/page-transition";

export const metadata: Metadata = {
  title: "+VENDAS OS | Software de gestão empresarial",
  description: "Workspace empresarial para CRM, vendas, marketing, projectos e operações.",
  applicationName: "+VENDAS OS",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body>{children}<PageTransition /></body></html>;
}
