"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function addScore(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required to log scores." };

  const { data: profile } = await supabase.from('users').select('tier').eq('id', user.id).single();
if (!profile) {
  return { error: "User profile not found." };
}

  const score = parseInt(formData.get("score") as string, 10);
  const date_played = formData.get("date") as string;

  if (!date_played || !Number.isFinite(score) || score < 1 || score > 45) {
    return { error: "Invalid Score. Must be Stableford format (1 - 45)." };
  }

  // 1. Insert the new score securely
  const { error: insertError } = await supabase.from('scores').insert({
    user_id: user.id,
    score,
    date_played
  });

  if (insertError) return { error: insertError.message || "Could not save this round. Try again." };

  // 2. Constraint Logic: Enforce the rolling 5-score limit per the PRD
  const { data: allScores } = await supabase
    .from('scores')
    .select('id')
    .eq('user_id', user.id)
    .order('date_played', { ascending: false })
    .order('created_at', { ascending: false });

  if (allScores && allScores.length > 5) {
    const idsToDelete = allScores.slice(5).map((s) => s.id);
    const { error: deleteError } = await supabase.from("scores").delete().in("id", idsToDelete);
    if (deleteError) {
      console.error("scores: trim after insert failed", deleteError);
      revalidatePath("/dashboard");
      return { error: deleteError.message || "Could not trim vault history." };
    }
  }

  revalidatePath('/dashboard');
  return { success: "Score logged and vault recalibrated." };
}

export async function updateScore(id: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required to log scores." };

  const { data: profile } = await supabase.from('users').select('tier').eq('id', user.id).single();
if (!profile) {
  return { error: "User profile not found." };
}

  const score = parseInt(formData.get("score") as string, 10);
  const date_played = formData.get("date") as string;

  if (!date_played || !Number.isFinite(score) || score < 1 || score > 45) {
    return { error: "Invalid Score. Must be Stableford format (1 - 45)." };
  }

  const { error } = await supabase.from('scores').update({ score, date_played }).eq('id', id).eq('user_id', user.id);
  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  return { success: "Score updated." };
}

export async function deleteScore(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required to log scores." };

  const { data: profile } = await supabase.from('users').select('tier').eq('id', user.id).single();
if (!profile) {
  return { error: "User profile not found." };
}

  const { error } = await supabase.from('scores').delete().eq('id', id).eq('user_id', user.id);
  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  return { success: "Score removed from the vault." };
}
