import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";
import { stripe } from "@/utils/stripe";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data: profile } = await supabase.from("users").select("*, charities(*)").eq("id", user.id).single();
  const { data: scores } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", user.id)
    .order("date_played", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5);
  
  // Fetch all wins (pending + approved + paid)
  const { data: allWins } = await supabase
    .from("winners")
    .select("id, match_tier, payout_amount, status, proof_url, created_at")
    .eq("user_id", user.id)
    .order('created_at', { ascending: false });

  // Draws the user has participated in
  const { count: drawsEntered } = await supabase
    .from("winners")
    .select("*", { count: 'exact', head: true })
    .eq("user_id", user.id);

  // Upcoming draw: find the latest draw date to estimate next
  const { data: lastDraw } = await supabase
    .from("draws")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(1);

  let subscriptionDetails = null;

  if (profile?.stripe_subscription_id) {
    try {
      const subscription = await stripe.subscriptions.retrieve(profile.stripe_subscription_id);
      subscriptionDetails = {
        status: subscription.status,
        current_period_end: (subscription as unknown as Record<string, number>).current_period_end,
      };
    } catch (error) {
      console.error("Error retrieving Stripe subscription:", error);
    }
  }

  return (
    <DashboardClient
      user={user}
      profile={profile}
      initialScores={scores || []}
      initialWins={allWins || []}
      subscriptionDetails={subscriptionDetails}
      drawsEntered={drawsEntered || 0}
      lastDrawDate={lastDraw?.[0]?.created_at || null}
    />
  );
}
