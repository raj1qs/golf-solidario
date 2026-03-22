import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import AdminClient from "./AdminClient";
import { getAdminAnalytics } from "@/app/actions/admin";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) redirect("/auth");
  
  const { createClient: createAdminClient } = await import("@supabase/supabase-js");
  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: profile } = await adminSupabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') redirect("/dashboard");

  const initialAnalytics = await getAdminAnalytics();
  
  // Verification queue
  const { data: verifications } = await supabase
    .from('winners')
    .select('id, user_id, match_tier, payout_amount, proof_url, status, users ( email )')
    .in('status', ['pending_upload', 'pending_review']);

  // All users for user management
  const { data: users } = await supabase
    .from('users')
    .select('id, email, tier, role, draws_participated, lifetime_winnings')
    .order('created_at', { ascending: false });

  // Full winners list for winners management
  const { data: allWinners } = await supabase
    .from('winners')
    .select('id, user_id, match_tier, payout_amount, proof_url, status, created_at, users ( email )')
    .order('created_at', { ascending: false });

  // Charities for charity management
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .order('created_at', { ascending: true });

  // Draw history
  const { data: drawHistory } = await supabase
    .from('draws')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  return (
    <AdminClient
      initialAnalytics={initialAnalytics}
      initialVerifications={verifications || []}
      initialUsers={users || []}
      initialWinners={allWinners || []}
      initialCharities={charities || []}
      initialDrawHistory={drawHistory || []}
    />
  );
}
