"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const allowedIntents = new Set(["launch", "grow", "organize", "explore"]);

export async function createWorkspace(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const intent = String(formData.get("intent") ?? "");

  if (name.length < 2 || name.length > 120 || !/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(slug) || !allowedIntents.has(intent)) {
    redirect("/onboarding?error=invalid");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.rpc("create_workspace", {
    workspace_name: name,
    workspace_slug: slug,
  });
  if (error) redirect("/onboarding?error=workspace");

  // Store this lightweight onboarding preference on the user's own profile.
  await supabase.auth.updateUser({ data: { onboarding_intent: intent } });
  redirect("/dashboard");
}
