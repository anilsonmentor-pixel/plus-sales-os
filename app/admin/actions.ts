"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requirePlatformAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sessão não encontrada.");
  const { data: allowed, error } = await supabase.rpc("is_platform_admin");
  if (error || allowed !== true) throw new Error("Acesso reservado à administração da plataforma.");
  return { supabase, user };
}

export async function createAdminInvitation(formData: FormData) {
  const { supabase, user } = await requirePlatformAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "admin");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Indica um email válido.");
  if (role !== "admin" && role !== "support") throw new Error("Função inválida.");

  const { data: existingAdmin } = await supabase.from("platform_admins").select("user_id").eq("email", email).maybeSingle();
  if (existingAdmin) throw new Error("Este email já está registado como administrador.");

  const { error } = await supabase.from("platform_admin_invitations").upsert({
    email, role, status: "pending", created_by: user.id, approved_by: null, registered_at: null, approved_at: null,
  }, { onConflict: "email" });
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function approvePlatformAdmin(formData: FormData) {
  const { supabase, user } = await requirePlatformAdmin();
  const userId = String(formData.get("user_id") ?? "");
  if (!userId) throw new Error("Administrador inválido.");
  const { data: pendingAdmin, error: lookupError } = await supabase.from("platform_admins")
    .select("email").eq("user_id", userId).eq("status", "pending").neq("role", "owner").maybeSingle();
  if (lookupError || !pendingAdmin) throw new Error("A conta não está pendente de validação.");
  const now = new Date().toISOString();
  const { error } = await supabase.from("platform_admins").update({
    status: "active", approved_by: user.id, approved_at: now, updated_at: now,
  }).eq("user_id", userId).eq("status", "pending").neq("role", "owner");
  if (error) throw new Error(error.message);
  await supabase.from("platform_admin_invitations").update({ status: "approved", approved_by: user.id, approved_at: now, updated_at: now }).eq("email", pendingAdmin.email);
  revalidatePath("/admin");
}

export async function changePlatformAdminStatus(formData: FormData) {
  const { supabase, user } = await requirePlatformAdmin();
  const userId = String(formData.get("user_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (userId === user.id) throw new Error("Não podes alterar o teu próprio acesso por esta acção.");
  if (!userId || !["suspended", "active", "revoked"].includes(status)) throw new Error("Alteração inválida.");
  const { error } = await supabase.from("platform_admins").update({
    status, updated_at: new Date().toISOString(),
  }).eq("user_id", userId).neq("role", "owner");
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function revokeAdminInvitation(formData: FormData) {
  const { supabase } = await requirePlatformAdmin();
  const invitationId = String(formData.get("invitation_id") ?? "");
  if (!invitationId) throw new Error("Convite inválido.");
  const { error } = await supabase.from("platform_admin_invitations").update({
    status: "revoked", updated_at: new Date().toISOString(),
  }).eq("id", invitationId).in("status", ["pending", "registered"]);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}
