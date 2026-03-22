"use server";

import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function signUp(formData: FormData) {
  const email = formData.get("email")?.toString();
  const password = formData.get("password")?.toString();
  const full_name = formData.get("full_name")?.toString();
  const selected_charity = formData.get("charity_id")?.toString();

  if (!email || !password || !full_name || !selected_charity) {
    return { error: "All fields, including selecting a foundation, are required." };
  }

  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        full_name,
      }
    },
  });

  if (error) return { error: error.message };

  if (data.user?.id) {
    // Wait for Supabase Trigger to create the public.users row
    await new Promise(resolve => setTimeout(resolve, 800));

    // Update with service role key to bypass RLS for unverified users
    const adminSupabase = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Some tables use charity_id, some use selected_charity; update both for safety
    await adminSupabase.from("users").update({
      selected_charity,
      charity_id: selected_charity
    }).eq("id", data.user.id);
  }

  return { success: "Success! Please check your email to verify your account." };
}

export async function signIn(formData: FormData) {
  const email = formData.get("email")?.toString();
  const password = formData.get("password")?.toString();
  if (!email || !password) return { error: "Email and password are required." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { error: error.message };

  if (data.user) {
    const adminSupabase = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    const { data: profile } = await adminSupabase
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .single();

    return { 
      success: "Logged in successfully.", 
      redirectTo: profile?.role === "admin" ? "/admin" : "/dashboard" 
    };
  }

  return { error: "Authentication failed. Could not retrieve user profile." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function autoSeedCharities() {
  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const mockCharities = [
    { name: 'Global Education Trust', category: 'Education', description: 'Providing elite coaching to underserved youth communities worldwide.', goal_amount: 50000 },
    { name: 'Ocean Conservation Base', category: 'Environment', description: 'Protecting marine life and restoring compromised coastal ecosystems.', goal_amount: 40000 },
    { name: 'Veterans Sporting Foundation', category: 'Community', description: 'Rehabilitating veterans through structured sports and golf therapy programs.', goal_amount: 20000 },
    { name: 'Youth Golf Initiative', category: 'Sports', description: 'Providing equipment and access to premium courses for young aspiring athletes.', goal_amount: 35000 },
    { name: 'Clean Oceans Trust', category: 'Environment', description: 'Funding advanced sea-bin technology deployments across major coastal municipalities.', goal_amount: 60000 },
    { name: 'Swing For A Cure', category: 'Health', description: 'Directing all philanthropic funding towards pediatric cancer research and hospital golf clinics.', goal_amount: 100000 },
    { name: 'Junior Golf Development Program', category: 'Education', description: 'Offering structured developmental programs and mentorship for underprivileged youth.', goal_amount: 25000 }
  ];

  const { data } = await adminSupabase.from('charities').select('id');
  if (!data || data.length < 7) {
    // To avoid duplicates if ran previously, delete existing mocks first
    await adminSupabase.from('charities').delete().neq('id', '00000000-0000-0000-0000-000000000000'); 
    await adminSupabase.from('charities').insert(mockCharities);
  }
}
