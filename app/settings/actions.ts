"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const colorPattern = /^#[0-9a-fA-F]{6}$/;
function clean(value: FormDataEntryValue | null, max = 160) {
  return String(value ?? "").trim().slice(0, max);
}
function checked(form: FormData, name: string) {
  return form.get(name) === "on";
}

export async function saveWorkspaceSettings(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id,role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    redirect("/settings?error=permission");
  }

  const organizationName = clean(formData.get("organization_name"), 120);
  const displayName = clean(formData.get("display_name"), 120);
  const logoUrl = clean(formData.get("logo_url"), 500);
  const primaryColor = clean(formData.get("primary_color"), 7);
  const accentColor = clean(formData.get("accent_color"), 7);
  const language = clean(formData.get("language"), 8);
  const timezone = clean(formData.get("timezone"), 64);
  const currency = clean(formData.get("currency"), 3);
  const dateFormat = clean(formData.get("date_format"), 20);
  const website = clean(formData.get("website"), 300);
  const supportEmail = clean(formData.get("support_email"), 254);
  const description = clean(formData.get("description"), 500);

  const validUrl = (value: string) => !value || /^https:\/\//i.test(value);
  if (organizationName.length < 2 || !colorPattern.test(primaryColor) ||
      !colorPattern.test(accentColor) || !["pt","en","fr","es"].includes(language) ||
      !["AOA","USD","EUR"].includes(currency) || !validUrl(logoUrl) || !validUrl(website) ||
      (supportEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail))) {
    redirect("/settings?error=validation");
  }

  const settings = {
    brand: { display_name: displayName, logo_url: logoUrl, primary_color: primaryColor, accent_color: accentColor },
    workspace: { language, timezone, currency, date_format: dateFormat },
    modules: {
      crm: checked(formData, "module_crm"),
      projects: checked(formData, "module_projects"),
      marketing: checked(formData, "module_marketing"),
      finance: checked(formData, "module_finance"),
      integrations: checked(formData, "module_integrations"),
    },
    notifications: {
      email: checked(formData, "notify_email"),
      in_app: checked(formData, "notify_in_app"),
      weekly_summary: checked(formData, "notify_weekly"),
    },
    public: { website, support_email: supportEmail, description },
  };

  const { error: orgError } = await supabase
    .from("organizations")
    .update({ name: organizationName, updated_at: new Date().toISOString() })
    .eq("id", membership.organization_id);

  if (orgError) redirect("/settings?error=save");

  const { error } = await supabase
    .from("organization_settings")
    .upsert({
      organization_id: membership.organization_id,
      settings,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    }, { onConflict: "organization_id" });

  if (error) redirect("/settings?error=save");
  redirect("/settings?saved=1");
}
