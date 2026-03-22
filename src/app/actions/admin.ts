"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function getAdminAnalytics() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return null;

  const { count: totalUsers } = await supabase.from('users').select('*', { count: 'exact', head: true });
  const { count: patronsCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).neq('tier', 'none');
  const currentPool = (patronsCount || 0) * 15;

  const { data: charities } = await supabase.from('charities').select('raised_amount');
  const totalCharity = charities?.reduce((acc: number, c: { raised_amount: number }) => acc + Number(c.raised_amount || 0), 0) || 0;

  // Draw statistics
  const { count: totalDraws } = await supabase.from('draws').select('*', { count: 'exact', head: true });
  const { data: latestDraw } = await supabase.from('draws').select('*').order('created_at', { ascending: false }).limit(1);
  
  // Winners statistics
  const { count: totalWinners } = await supabase.from('winners').select('*', { count: 'exact', head: true });
  const { data: totalPaidOut } = await supabase.from('winners').select('payout_amount').eq('status', 'approved');
  const paidOutSum = totalPaidOut?.reduce((acc: number, w: { payout_amount: number }) => acc + Number(w.payout_amount || 0), 0) || 0;

  // Pending verifications count
  const { count: pendingCount } = await supabase.from('winners').select('*', { count: 'exact', head: true }).in('status', ['pending_upload', 'pending_review']);

  return {
    totalUsers: totalUsers || 0,
    activePatrons: patronsCount || 0,
    prizePool: currentPool,
    charityTotal: totalCharity,
    totalDraws: totalDraws || 0,
    totalWinners: totalWinners || 0,
    totalPaidOut: paidOutSum,
    pendingVerifications: pendingCount || 0,
    lastDrawDate: latestDraw?.[0]?.created_at || null,
    lastDrawNumbers: latestDraw?.[0]?.drawn_numbers || [],
    jackpotRolledOver: latestDraw?.[0]?.jackpot_rolled_over || 0,
  };
}

export async function executeDrawSimulation(_algorithmType: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const analytics = await getAdminAnalytics();
  const pool = analytics?.prizePool || 10000;

  return {
    jackpotPool: pool * 0.40,
    tier4Pool: pool * 0.35,
    tier3Pool: pool * 0.25,
    projectedWinners: {
      match5: 0,
      match4: 3,
      match3: 24
    }
  };
}

export async function getUsers() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { data, error } = await supabase.from('users').select('id, email, tier, role, draws_participated, lifetime_winnings').order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { users: data };
}

export async function updateUserTier(userId: string, newTier: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('users').update({ tier: newTier }).eq('id', userId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function banUser(userId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('users').update({ role: 'banned', tier: 'none' }).eq('id', userId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function adminDeleteUser(userId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('users').delete().eq('id', userId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

// ═══ ADMIN SCORE EDITING ═══
export async function adminGetUserScores(userId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { data, error } = await supabase.from('scores').select('*').eq('user_id', userId).order('date_played', { ascending: false });
  if (error) return { error: error.message };
  return { scores: data || [] };
}

export async function adminUpdateScore(scoreId: string, score: number, datePlayed: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  if (score < 1 || score > 45) return { error: "Invalid Stableford score (1-45)" };

  const { error } = await supabase.from('scores').update({ score, date_played: datePlayed }).eq('id', scoreId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function adminDeleteScore(scoreId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('scores').delete().eq('id', scoreId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

// ═══ WINNERS MANAGEMENT ═══
export async function markPayoutCompleted(winnerId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('winners').update({ status: 'paid' }).eq('id', winnerId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

// ═══ ADMIN CHARITY MANAGEMENT ═══
export async function adminCreateCharity(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const goal_amount = parseInt(formData.get("goal_amount") as string) || 0;
  const image_url = formData.get("image_url") as string || null;
  const featured = formData.get("featured") === 'true';

  const { error } = await supabase.from('charities').insert([
    { name, description, category, goal_amount, raised_amount: 0, active_patrons: 0, image_url, featured }
  ]);

  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function adminUpdateCharity(id: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const goal_amount = parseInt(formData.get("goal_amount") as string) || 0;
  const image_url = formData.get("image_url") as string || null;
  const featured = formData.get("featured") === 'true';

  const { error } = await supabase.from('charities').update({ name, description, category, goal_amount, image_url, featured }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function adminDeleteCharity(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('charities').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function toggleCharityFeatured(id: string, featured: boolean) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('charities').update({ featured }).eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

// ═══ CHARITY EVENTS MANAGEMENT ═══
export async function adminCreateEvent(charityId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const event_date = formData.get("event_date") as string;
  const location = formData.get("location") as string;

  const { error } = await supabase.from('charity_events').insert([
    { charity_id: charityId, title, description, event_date, location }
  ]);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}

export async function adminDeleteEvent(eventId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== 'admin') return { error: "Unauthorized" };

  const { error } = await supabase.from('charity_events').delete().eq('id', eventId);
  if (error) return { error: error.message };
  revalidatePath('/admin');
  return { success: true };
}
