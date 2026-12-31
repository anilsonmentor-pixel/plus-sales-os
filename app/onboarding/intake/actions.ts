"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const allowedRoles = new Set(["owner", "manager", "sales", "operations", "team_member", "exploring"]);
const allowedBusinessTypes = new Set(["services", "retail", "education", "technology", "consulting", "other"]);
const allowedGoals = new Set(["get_clients", "increase_sales", "manage_customers", "manage_projects", "organize_finance", "centralize_operations", "explore"]);
const allowedModules = new Set(["crm", "sales", "marketing", "projects", "finance", "reports", "automation"]);
const allowedTeamSizes = new Set(["solo", "2-5", "6-20", "21+"]);

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { supabase, user };
}

export async function saveClientIntentDraft(formData: FormData) {
  const role = String(formData.get("role") ?? "");
  const businessType = String(formData.get("businessType") ?? "");
  const goal = String(formData.get("goal") ?? "");
  const teamSize = String(formData.get("teamSize") ?? "");
  const challenge = String(formData.get("challenge") ?? "").trim().slice(0, 1000);
  const modules = formData.getAll("modules").map(String).filter(value => allowedModules.has(value));

  const draft = {
    role: allowedRoles.has(role) ? role : "",
    business_type: allowedBusinessTypes.has(businessType) ? businessType : "",
    primary_goal: allowedGoals.has(goal) ? goal : "",
    modules,
    team_size: allowedTeamSizes.has(teamSize) ? teamSize : "",
    main_challenge: challenge,
    saved_at: new Date().toISOString()
  };

  const { supabase, user } = await getAuthenticatedUser();
  const { error } = await supabase.auth.updateUser({
    data: { ...(user.user_metadata ?? {}), sellmore_intake_draft: draft }
  });
  if (error) redirect("/onboarding/intake?error=save");
  redirect("/onboarding/intake?saved=draft");
}

export async function saveClientIntent(formData: FormData) {
  const role = String(formData.get("role") ?? "");
  const businessType = String(formData.get("businessType") ?? "");
  const goal = String(formData.get("goal") ?? "");
  const teamSize = String(formData.get("teamSize") ?? "");
  const challenge = String(formData.get("challenge") ?? "").trim().slice(0, 1000);
  const modules = formData.getAll("modules").map(String).filter(value => allowedModules.has(value));

  if (!allowedRoles.has(role) || !allowedBusinessTypes.has(businessType) ||
      !allowedGoals.has(goal) || !allowedTeamSizes.has(teamSize) || modules.length === 0) {
    redirect("/onboarding/intake?error=required");
  }

  const { supabase, user } = await getAuthenticatedUser();
  const { error } = await supabase.auth.updateUser({
    data: {
      ...(user.user_metadata ?? {}),
      sellmore_intake_completed: true,
      sellmore_intake_draft: null,
      sellmore_intake: {
        role, business_type: businessType, primary_goal: goal,
        modules, team_size: teamSize, main_challenge: challenge,
        completed_at: new Date().toISOString()
      }
    }
  });
  if (error) redirect("/onboarding/intake?error=save");
  redirect("/auth/route");
}
