import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import "./brand-refresh.css";
import "./navy-motion.css";
import "./workspace-navigation.css";
import "./obsidian-orange.css";
import "./visual-system.css";
import "./homepage.css";
import "./pulse.css";
import SiteProvider from "./components/site-provider";
import { getSite } from "@/lib/site-server";
import { themeCss } from "@/lib/site";
import Effects from "./components/effects";
import ThemeRuntime from "./components/theme-runtime";
import PageTransition from "./components/page-transition";

export const metadata: Metadata = {
  title: "+VENDAS OS | Software de gestão empresarial",
  description: "Plataforma de gestão empresarial para CRM, vendas, marketing, projectos e operações.",
  applicationName: "+VENDAS OS",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const site = await getSite();
  return <html lang="pt"><body><style>{themeCss(site)}</style><SiteProvider value={site}><ThemeRuntime theme={site.theme} />{children}<PageTransition /><Effects /></SiteProvider></body></html>;
}
