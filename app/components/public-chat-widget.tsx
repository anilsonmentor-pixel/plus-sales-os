"use client";

import { useState, useTransition, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { sendPublicChatMessage } from "@/app/chat/actions";

export default function PublicChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  if (pathname === "/login" || pathname.startsWith("/dashboard") || pathname.startsWith("/crm") ||
      pathname.startsWith("/settings") || pathname.startsWith("/reports") || pathname.startsWith("/projects") ||
      pathname.startsWith("/marketing") || pathname.startsWith("/onboarding") || pathname.startsWith("/planos") ||
      pathname.startsWith("/servicos")) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    startTransition(async () => {
      const result = await sendPublicChatMessage(data);
      if (result.ok) {
        setSent(true);
        form.reset();
      } else {
        setError(result.message);
      }
    });
  }

  return <div className="pv-chat-root">
    {open && <section className="pv-chat-panel" aria-label="Conversa com a equipa +VENDAS">
      <header className="pv-chat-head"><span className="pv-chat-mark">+</span><div><b>Fala com a +VENDAS</b><small>Conta-nos o que precisas. A equipa dará seguimento.</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Fechar chat">×</button></header>
      <div className="pv-chat-body">
        {sent ? <div className="pv-chat-success"><span>✓</span><b>Mensagem recebida.</b><p>A tua mensagem foi encaminhada para a equipa. Responderemos através do email indicado.</p><button type="button" onClick={() => setSent(false)}>Enviar outra mensagem</button></div> :
          <><p className="pv-chat-intro">Olá! Estamos disponíveis para perceber o teu desafio e indicar o próximo passo.</p>
          <form onSubmit={submit}>
            <label>Nome<input name="name" required minLength={2} maxLength={120} placeholder="O teu nome"/></label>
            <label>Email<input name="email" type="email" required maxLength={254} placeholder="nome@empresa.com"/></label>
            <label>Telefone <span>(opcional)</span><input name="phone" maxLength={40} placeholder="+244 ..."/></label>
            <label>Como podemos ajudar?<textarea name="message" required minLength={10} maxLength={1600} rows={4} placeholder="Escreve a tua mensagem..."/></label>
            <div className="pv-chat-trap" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
            {error && <p className="pv-chat-error" role="alert">{error}</p>}
            <button className="pv-chat-send" type="submit" disabled={busy}>{busy ? "A enviar…" : "Enviar mensagem"} <span>↗</span></button>
          </form>
          <p className="pv-chat-privacy">Ao enviar, autorizas a equipa a usar estes dados apenas para responder ao teu pedido.</p>
          <Link className="pv-chat-alt" href="/solicitar-orcamento">Preferes um pedido detalhado? Abre o formulário.</Link></>}
      </div>
    </section>}
    <button className="pv-chat-launcher" type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-label={open ? "Fechar conversa" : "Abrir conversa"}><span>{open ? "×" : "✉"}</span>{!open && <b>Falar connosco</b>}</button>
  </div>;
}
