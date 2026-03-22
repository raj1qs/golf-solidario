"use server";

import { stripe } from "@/utils/stripe";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function createCheckoutSession(tier: 'initiate' | 'patron' | 'founder', frequency: 'monthly' | 'yearly') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required to upgrade echelons.");

  const { data: profile } = await supabase.from("users").select("stripe_customer_id").eq("id", user.id).single();

  const origin = (await headers()).get("origin") || "http://localhost:3000";

  const priceId = process.env[`STRIPE_PRICE_${tier.toUpperCase()}_${frequency.toUpperCase()}`];
  if (!priceId) throw new Error(`Price ID not configured for ${tier} ${frequency}`);

  const sessionParams: any = {
    payment_method_types: ["card"],
    billing_address_collection: "required",
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: "subscription",
    client_reference_id: user.id,
    customer_email: user.email,
    metadata: { tier, frequency, userId: user.id },
    success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}&status=success`,
    cancel_url: `${origin}/#membership`,
    allow_promotion_codes: true,
    subscription_data: {
      metadata: { tier, userId: user.id },
    },
  };

  if (profile?.stripe_customer_id) {
    sessionParams.customer = profile.stripe_customer_id;
    delete sessionParams.customer_email;
  }

  const session = await stripe.checkout.sessions.create(sessionParams);

  if (session.url) {
    redirect(session.url);
  }
}

export async function createPortalSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required to manage billing.");

  const { data: profile } = await supabase.from('users').select('stripe_customer_id').eq('id', user.id).single();
  if (!profile?.stripe_customer_id) throw new Error("No active billing profile found.");

  const origin = (await headers()).get("origin") || "http://localhost:3000";

  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${origin}/dashboard`,
  });

  if (session.url) {
    redirect(session.url);
  }
}
