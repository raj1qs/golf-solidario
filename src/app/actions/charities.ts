"use server";

import { createClient } from "@/utils/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function getAllCharities() {
  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data } = await adminSupabase.from('charities').select('*').order('created_at', { ascending: true });
  return data || [];
}

export async function updateUserCharity(charityId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "You must be logged in to select a foundation." };
  }

  const { error } = await supabase
    .from("users")
    .update({ selected_charity: charityId })
    .eq("id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function updateCharityPercentage(percentage: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Authentication required." };

  if (percentage < 10 || percentage > 100) {
    return { success: false, error: "Contribution must be between 10% and 100%." };
  }

  const { error } = await supabase
    .from("users")
    .update({ charity_percentage: percentage })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function makeDonation(charityId: string, amount: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Authentication required." };

  if (amount <= 0) return { success: false, error: "Donation amount must be positive." };

  // Record the donation
  const { error: donationError } = await supabase.from("donations").insert({
    user_id: user.id,
    charity_id: charityId,
    amount,
  });
  if (donationError) return { success: false, error: donationError.message };

  // Update the charity's raised amount
  const { data: charity } = await supabase
    .from("charities")
    .select("raised_amount")
    .eq("id", charityId)
    .single();

  if (charity) {
    await supabase
      .from("charities")
      .update({ raised_amount: Number(charity.raised_amount || 0) + amount })
      .eq("id", charityId);
  }

  return { success: true };
}

// Admins can create charities
export async function createCharity(formData: FormData) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };
  
  const { data: profile } = await supabase.from('users').select('authority').eq('id', user.id).single();
  if (profile?.authority !== 'admin') return { success: false, error: "Unauthorized" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const goal_amount = parseInt(formData.get("goal_amount") as string) || 0;

  const { error } = await supabase.from('charities').insert([
    { name, description, category, goal_amount, raised_amount: 0, active_patrons: 0 }
  ]);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

// Admins can update charities
export async function updateCharity(id: string, formData: FormData) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };
  
  const { data: profile } = await supabase.from('users').select('authority').eq('id', user.id).single();
  if (profile?.authority !== 'admin') return { success: false, error: "Unauthorized" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const goal_amount = parseInt(formData.get("goal_amount") as string) || 0;

  const { error } = await supabase.from('charities').update(
    { name, description, category, goal_amount }
  ).eq("id", id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

// Admins can delete charities
export async function deleteCharity(id: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };
  
  const { data: profile } = await supabase.from('users').select('authority').eq('id', user.id).single();
  if (profile?.authority !== 'admin') return { success: false, error: "Unauthorized" };

  const { error } = await supabase.from('charities').delete().eq('id', id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}
