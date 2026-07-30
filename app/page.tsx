import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import HomeClient from "@/components/HomeClient";

export default async function Page() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, goals")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.goals || profile.goals.length === 0) {
    redirect("/onboarding");
  }

  return <HomeClient username={profile.username} goals={profile.goals} />;
}