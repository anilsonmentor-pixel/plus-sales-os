import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import "./brand-refresh.css";
import "./navy-motion.css";
import "./hub-home.css";
import "./home-photography.css";
import "./workspace-navigation.css";
import "./obsidian-orange.css";
import PageTransition from "./components/page-transition";
import SitePreferencesRuntime from "./components/site-preferences-runtime";
import PublicChatWidget from "./components/public-chat-widget";

export const metadata: Metadata = {
  title: "+VENDAS | Business, Creativity & Technology",
  description: "Estratégia, criatividade e tecnologia para marcas e negócios em evolução.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body>{children}<SitePreferencesRuntime /><PublicChatWidget /><PageTransition /></body></html>;
}
