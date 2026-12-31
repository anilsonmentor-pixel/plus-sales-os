"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const allowedRoles = new Set(["owner", "manager", "sales", "operations", "team_member", "exploring"]);
const allowedBusinessTypes = new Set(["services", "retail", "education", "technology", "consulting", "other"]);
const allowedGoals = new Set(["get_clients", "increase_sales", "manage_customers", "manage_projects", "organize_finance", "centralize_operations", "explore"]);
const allowedModules = new Set(["crm", "sales", "marketing", "projects", "finance", "reports", "automation"]);

export async function saveClientIntent(formData: FormData) {
  const role = String(formData.get("role") ?? "");
  const businessType = String(formData.get("businessType") ?? "");
  const goal = String(formData.get("goal") ?? "");
  const teamSize = String(formData.get("teamSize") ?? "");
  const challenge = String(formData.get("challenge") ?? "").trim().slice(0, 1000);
  const modules = formData.getAll("modules").map(String).filter(value => allowedModules.has(value));

  if (!allowedRoles.has(role) || !allowedBusinessTypes.has(businessType) ||
      !allowedGoals.has(goal) || !["solo", "2-5", "6-20", "21+"].includes(teamSize) || modules.length === 0) {
    redirect("/onboarding/intake?error=required");
  }

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const previous = user.user_metadata ?? {};
  const { error: updateError } = await supabase.auth.updateUser({
    data: {
      ...previous,
      sellmore_intake_completed: true,
      sellmore_intake: {
        role, business_type: businessType, primary_goal: goal,
        modules, team_size: teamSize, main_challenge: challenge,
        completed_at: new Date().toISOString()
      }
    }
  });
  if (updateError) redirect("/onboarding/intake?error=save");
  redirect("/auth/route");
}
