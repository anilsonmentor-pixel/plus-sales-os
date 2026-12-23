"use server";

import { createClient } from "@/lib/supabase/server";

const PLUS_VENDAS_ORG = "fad0446d-89c5-4d6d-8070-7df427ed614c";

export type ChatResult = { ok: true } | { ok: false; message: string };

export async function sendPublicChatMessage(formData: FormData): Promise<ChatResult> {
  if (String(formData.get("website") ?? "").trim()) return { ok: true };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (name.length < 2 || name.length > 120) return { ok: false, message: "Indica o teu nome (2 a 120 caracteres)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { ok: false, message: "Indica um email válido para podermos responder." };
  if (phone.length > 40) return { ok: false, message: "O telefone é demasiado longo." };
  if (message.length < 10 || message.length > 1600) return { ok: false, message: "Escreve uma mensagem entre 10 e 1600 caracteres." };

  const supabase = await createClient();
  const { error } = await supabase.from("public_inquiries").insert({
    organization_id: PLUS_VENDAS_ORG,
    full_name: name,
    email,
    phone: phone || null,
    service: "Chat do site",
    message,
    status: "new",
  });

  if (error) {
    console.error("Public chat submission failed:", error.message);
    return { ok: false, message: "Não foi possível enviar agora. Tenta novamente ou usa o formulário de contacto." };
  }
  return { ok: true };
}
