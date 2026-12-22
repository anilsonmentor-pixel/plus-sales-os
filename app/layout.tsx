import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";

export const metadata: Metadata = {
  title: "+SALES | Business & Technology Solutions",
  description: "Websites, branding, marketing, CRM e análise de negócio para empresas em crescimento.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt"><body>{children}</body></html>;
}
