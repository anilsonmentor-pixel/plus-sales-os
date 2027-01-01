import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";
import "./auth.css";
import "./brand-refresh.css";
import "./navy-motion.css";
import "./workspace-navigation.css";
import "./obsidian-orange.css";
import "./visual-system.css";
import "./homepage.css";
import "./sellmore-brand.css";
import "./sellmore-motion.css";
import "./public-experience.css";
import "./readability-quality.css";
import "./light-identity.css";
import SiteControls from "./components/site-controls";
import CookieConsent from "./components/cookie-consent";
import ThemeRuntime from "./components/theme-runtime";
import PageTransition from "./components/page-transition";
import InteractionSounds from "./components/interaction-sounds";
import VisualPublication from "./components/visual-publication";

export const metadata: Metadata = {
  title: "Sellmore | Software de gestão empresarial",
  description: "Plataforma de gestão empresarial para CRM, vendas, marketing, projectos e operações.",
  applicationName: "Sellmore",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let initialTheme: Record<string,string> | null = null;
  let visualPublication = null;
  try { const s = await createClient(); const {data} = await s.from("site_publications").select("content").eq("key","visual-global").maybeSingle(); visualPublication = data?.content ?? null; } catch {}
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: membership } = await supabase
        .from("organization_members")
        .select("organization_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();
      if (membership?.organization_id) {
        const { data: settings } = await supabase
          .from("organization_settings")
          .select("visual_theme")
          .eq("organization_id", membership.organization_id)
          .maybeSingle();
        if (settings?.visual_theme && typeof settings.visual_theme === "object") {
          initialTheme = settings.visual_theme as Record<string,string>;
        }
      }
    }
  } catch {
    // Keep the default visual system available if the settings table is not deployed yet.
  }
  return <html lang="pt"><body><VisualPublication data={visualPublication}/><ThemeRuntime initialTheme={initialTheme}/>{children}<PageTransition/><InteractionSounds/><CookieConsent/><SiteControls/></body></html>;
}
