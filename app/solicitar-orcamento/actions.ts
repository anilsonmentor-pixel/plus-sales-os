"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const PLUS_SALES_ORG = "fad0446d-89c5-4d6d-8070-7df427ed614c";

export async function submitInquiry(formData: FormData) {
  // Honeypot: quietly accept bot submissions without storing them.
  if (String(formData.get("website") ?? "").trim()) redirect("/solicitar-orcamento?success=1");

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const service = String(formData.get("service") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (fullName.length < 2 || fullName.length > 120 || !validEmail || email.length > 254 ||
      phone.length > 40 || service.length < 2 || service.length > 100 ||
      message.length < 10 || message.length > 2000) {
    redirect("/solicitar-orcamento?error=validation");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("public_inquiries").insert({
    organization_id: PLUS_SALES_ORG,
    full_name: fullName,
    email,
    phone: phone || null,
    service,
    message,
    status: "new",
  });

  if (error) redirect("/solicitar-orcamento?error=save");
  redirect("/solicitar-orcamento?success=1");
}
