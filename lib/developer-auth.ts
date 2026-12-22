import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getDeveloperAdminContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "unauthorized" as const };

  const { data: membership, error } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error || !membership) return { error: "workspace" as const };
  if (!["owner", "admin"].includes(membership.role)) return { error: "forbidden" as const };

  const admin = createAdminClient();
  if (!admin) return { error: "configuration" as const };

  return { admin, user, organizationId: membership.organization_id };
}
