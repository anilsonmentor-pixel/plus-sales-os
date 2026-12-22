"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string;
        action?: string;
        theme?: "light" | "dark" | "auto";
        callback?: (token: string) => void;
        "expired-callback"?: () => void;
        "error-callback"?: () => void;
      }) => string;
      remove: (widgetId: string) => void;
    };
  }
}

type HumanCheckProps = {
  action: "login" | "inquiry";
  theme?: "light" | "dark";
  name?: string;
  onTokenChange?: (token: string) => void;
};

export default function HumanCheck({ action, theme = "light", name, onTokenChange }: HumanCheckProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !containerRef.current) {
      setStatus("missing");
      return;
    }

    let cancelled = false;
    const mount = () => {
      if (cancelled || !containerRef.current || !window.turnstile || widgetIdRef.current) return;
      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme,
          callback: (value) => {
            setToken(value);
            onTokenChange?.(value);
            setStatus("ready");
          },
          "expired-callback": () => {
            setToken("");
            onTokenChange?.("");
            setStatus("ready");
          },
          "error-callback": () => {
            setToken("");
            onTokenChange?.("");
            setStatus("error");
          },
        });
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    };

    const existing = document.getElementById("cloudflare-turnstile-script") as HTMLScriptElement | null;
    if (window.turnstile) {
      mount();
    } else if (existing) {
      existing.addEventListener("load", mount);
      existing.addEventListener("error", () => setStatus("error"), { once: true });
    } else {
      const script = document.createElement("script");
      script.id = "cloudflare-turnstile-script";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = mount;
      script.onerror = () => setStatus("error");
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, action, theme, onTokenChange]);

  return (
    <div className={`human-check human-check-${theme}`} aria-live="polite">
      {siteKey ? (
        <>
          <div ref={containerRef} />
          {status === "loading" && <small>A carregar a verificação de segurança…</small>}
          {status === "error" && <small className="human-check-error">Não foi possível verificar. Actualiza a página e tenta novamente.</small>}
          {token && <small className="human-check-success">Verificação concluída.</small>}
        </>
      ) : (
        <small className="human-check-error">Protecção anti-robô ainda não configurada. O acesso ficará bloqueado até a configuração ser concluída.</small>
      )}
      {name && <input type="hidden" name={name} value={token} />}
    </div>
  );
}
