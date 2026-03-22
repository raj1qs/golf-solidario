"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function submitVerificationProof(winnerId: string, proofUrl: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication Required" };

  // Strict Row Level validation before pushing state update
  const { error } = await supabase.from('winners')
    .update({ proof_url: proofUrl, status: 'pending_review' })
    .eq('id', winnerId)
    .eq('user_id', user.id); // Protects injections making sure user is owner

  if (error) return { error: error.message };
  
  revalidatePath('/dashboard');
  return { success: "Eligibility Proof successfully routed to Society Admin Control." };
}

export async function processAdminVerification(winnerId: string, decision: 'approved' | 'rejected') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Restrict to admins 
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return { error: "Command access exclusively required." };

  const { error } = await supabase.from('winners')
    .update({ status: decision })
    .eq('id', winnerId);

  // Note: Inside an enterprise Stripe build, an `approved` decision here would instantly invoke `stripe.transfers.create` for an exact real-cash payout to the user's connected account.

  if (error) return { error: error.message };
  
  revalidatePath('/admin');
  return { success: `Payout Proof has been forcibly ${decision.toUpperCase()}.` };
}
