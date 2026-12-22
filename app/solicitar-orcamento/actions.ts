"use server";

import { redirect } from "next/navigation";
import { createInquiryAdminClient } from "@/lib/supabase/inquiry-admin";
import { verifyTurnstile } from "@/lib/turnstile";

const PLUS_VENDAS_ORG = "fad0446d-89c5-4d6d-8070-7df427ed614c";
const MAX_FILES = 5;
const MAX_TOTAL_BYTES = 3 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf", "image/jpeg", "image/png", "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain", "application/zip",
]);
const reasonLabels: Record<string,string> = {
  launch: "Quero lançar uma ideia ou negócio",
  grow: "Quero atrair clientes e vender mais",
  organize: "Quero organizar a minha operação",
  explore: "Ainda estou a explorar possibilidades",
};

export async function submitInquiry(formData: FormData) {
  if (String(formData.get("website") ?? "").trim()) redirect("/solicitar-orcamento?success=1");

  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || !process.env.TURNSTILE_SECRET_KEY) {
    redirect("/solicitar-orcamento?error=configuration");
  }
  const humanToken = String(formData.get("turnstileToken") ?? "");
  const isHuman = await verifyTurnstile(humanToken, "inquiry");
  if (!isHuman) redirect("/solicitar-orcamento?error=human");

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const reason = String(formData.get("reason") ?? "");
  const service = String(formData.get("service") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const reasonLabel = reasonLabels[reason];
  const files = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (fullName.length < 2 || fullName.length > 120 || !validEmail || email.length > 254 ||
      phone.length > 40 || !reasonLabel || service.length < 2 || service.length > 100 ||
      message.length < 10 || message.length > 1600 || files.length > MAX_FILES ||
      totalBytes > MAX_TOTAL_BYTES || files.some(file => !ALLOWED_TYPES.has(file.type) || file.size > MAX_TOTAL_BYTES)) {
    redirect("/solicitar-orcamento?error=validation");
  }

  const supabase = createInquiryAdminClient();
  if (!supabase) redirect("/solicitar-orcamento?error=configuration");

  const inquiryId = crypto.randomUUID();
  const uploaded: { name: string; path: string; size: number; type: string }[] = [];
  const initialMessage = [
    `Motivo do contacto: ${reasonLabel}.`,
    `Objectivo / contexto: ${message}`,
  ].join("\\n\\n");

  const { error: inquiryError } = await supabase.from("public_inquiries").insert({
    id: inquiryId,
    organization_id: PLUS_VENDAS_ORG,
    full_name: fullName,
    email,
    phone: phone || null,
    service,
    message: initialMessage,
    status: "new",
  });
  if (inquiryError) redirect("/solicitar-orcamento?error=save");

  for (const file of files) {
    const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100) || "document";
    const path = `${inquiryId}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("client-briefs").upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) {
      if (uploaded.length) await supabase.storage.from("client-briefs").remove(uploaded.map(item => item.path));
      await supabase.from("public_inquiries").delete().eq("id", inquiryId).eq("organization_id", PLUS_VENDAS_ORG);
      redirect("/solicitar-orcamento?error=upload");
    }
    uploaded.push({ name: safeName, path, size: file.size, type: file.type });
  }

  if (uploaded.length) {
    const fullMessage = [
      initialMessage,
      `FICHEIROS ANEXADOS (armazenamento privado):\\n${uploaded.map(file => `- ${file.name} | ${file.path} | ${file.size} bytes | ${file.type}`).join("\\n")}`,
    ].join("\\n\\n");
    const { error: updateError } = await supabase.from("public_inquiries")
      .update({ message: fullMessage })
      .eq("id", inquiryId)
      .eq("organization_id", PLUS_VENDAS_ORG);
    if (updateError) {
      await supabase.storage.from("client-briefs").remove(uploaded.map(item => item.path));
      await supabase.from("public_inquiries").delete().eq("id", inquiryId).eq("organization_id", PLUS_VENDAS_ORG);
      redirect("/solicitar-orcamento?error=save");
    }
  }
  redirect("/solicitar-orcamento?success=1");
}
