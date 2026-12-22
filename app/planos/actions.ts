"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function startFreeTrial() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error: membershipError } = await supabase
    .from("organization_members")
    .select("organization_id,role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membershipError || !membership) redirect("/onboarding");
  if (membership.role !== "owner") redirect("/planos?error=owner");

  const { error } = await supabase.rpc("start_organization_free_trial", {
    target_organization_id: membership.organization_id,
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("already exists")) redirect("/planos?error=used");
    redirect("/planos?error=start");
  }

  redirect("/dashboard");
}
