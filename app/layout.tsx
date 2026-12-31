import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import "./brand-refresh.css";
import "./navy-motion.css";
import "./workspace-navigation.css";
import "./obsidian-orange.css";
import "./visual-system.css";
import "./homepage.css";
import ThemeRuntime from "./components/theme-runtime";
import FaqPet from "./components/faq-pet";
import PageTransition from "./components/page-transition";

export const metadata: Metadata = {
  title: "+VENDAS OS | Software de gestão empresarial",
  description: "Plataforma de gestão empresarial para CRM, vendas, marketing, projectos e operações.",
  applicationName: "+VENDAS OS",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body><ThemeRuntime />{children}<FaqPet /><PageTransition /></body></html>;
}
