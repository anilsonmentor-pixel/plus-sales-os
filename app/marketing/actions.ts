"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function getWorkspace() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("Não foi possível identificar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");
  return { supabase, user, organizationId: membership.organization_id };
}

const platforms = ["facebook", "instagram", "linkedin", "tiktok", "youtube", "other"];
const statuses = ["draft", "ready", "scheduled", "published", "archived"];

export async function createMarketingPost(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const platform = String(formData.get("platform") ?? "");
  const caption = String(formData.get("caption") ?? "").trim();
  const campaign = String(formData.get("campaign") ?? "").trim();
  const mediaUrl = String(formData.get("media_url") ?? "").trim();
  const scheduledValue = String(formData.get("scheduled_at") ?? "").trim();
  const status = String(formData.get("status") ?? "draft");

  if (title.length < 2 || title.length > 160 || !platforms.includes(platform) || !["draft","ready","scheduled"].includes(status) || caption.length > 5000 || campaign.length > 120) {
    redirect("/marketing?error=invalid");
  }

  let scheduledAt: string | null = null;
  if (scheduledValue) {
    const date = new Date(`${scheduledValue}:00+01:00`);
    if (Number.isNaN(date.getTime())) redirect("/marketing?error=date");
    scheduledAt = date.toISOString();
  }
  if (status === "scheduled" && !scheduledAt) redirect("/marketing?error=date");

  if (mediaUrl) {
    try {
      const url = new URL(mediaUrl);
      if (!["http:", "https:"].includes(url.protocol)) redirect("/marketing?error=url");
    } catch {
      redirect("/marketing?error=url");
    }
  }

  const { supabase, user, organizationId } = await getWorkspace();
  const { error } = await supabase.from("marketing_posts").insert({
    organization_id: organizationId,
    title,
    platform,
    caption,
    campaign: campaign || null,
    media_url: mediaUrl || null,
    scheduled_at: scheduledAt,
    created_by: user.id,
    status,
  });

  if (error) redirect("/marketing?error=save");
  revalidatePath("/marketing");
  revalidatePath("/");
  redirect("/marketing?success=created");
}

export async function updateMarketingPostStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !statuses.includes(status)) redirect("/marketing?error=invalid");

  const { supabase, organizationId } = await getWorkspace();
  const { error } = await supabase
    .from("marketing_posts")
    .update({ status })
    .eq("id", id)
    .eq("organization_id", organizationId);

  if (error) redirect("/marketing?error=save");
  revalidatePath("/marketing");
  revalidatePath("/");
}

export async function deleteMarketingPost(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/marketing?error=invalid");

  const { supabase, organizationId } = await getWorkspace();
  const { error } = await supabase
    .from("marketing_posts")
    .delete()
    .eq("id", id)
    .eq("organization_id", organizationId);

  if (error) redirect("/marketing?error=delete");
  revalidatePath("/marketing");
  revalidatePath("/");
}
