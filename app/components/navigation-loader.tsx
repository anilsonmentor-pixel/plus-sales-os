"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    let fallback: ReturnType<typeof setTimeout> | undefined;

    const start = (event: Event) => {
      if (event.type === "click") {
        const mouse = event as MouseEvent;
        if (mouse.defaultPrevented || mouse.button !== 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey) return;
        const target = event.target as HTMLElement | null;
        const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
        if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      }

      if (event.type === "submit") {
        const form = event.target as HTMLFormElement;
        if (form.target === "_blank") return;
      }

      setVisible(true);
      if (fallback) clearTimeout(fallback);
      fallback = setTimeout(() => setVisible(false), 9000);
    };

    document.addEventListener("click", start, true);
    document.addEventListener("submit", start, true);
    return () => {
      document.removeEventListener("click", start, true);
      document.removeEventListener("submit", start, true);
      if (fallback) clearTimeout(fallback);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="navigation-loader" role="status" aria-live="polite" aria-label="A carregar página">
      <div className="navigation-loader-mark">
        <svg viewBox="0 0 72 72" role="img" aria-label="+VENDAS">
          <path d="M12 17 L31 54 L48 26" />
          <path d="M39 26 H57 V44" />
          <path d="M48 35 L57 26" />
        </svg>
      </div>
      <span className="navigation-loader-track"><i /></span>
      <span className="navigation-loader-caption">A PREPARAR O TEU ESPAÇO</span>
    </div>
  );
}
