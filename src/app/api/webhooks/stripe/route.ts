import { NextResponse } from "next/server";
import { stripe } from "@/utils/stripe";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature") as string;
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as any;
      const customerId = session.customer as string;
      const subId = session.subscription as string;
      const userId = session.client_reference_id as string;
      const tier = session.metadata?.tier || "patron";

      if (userId) {
        await supabase.from("users").update({
          tier,
          stripe_customer_id: customerId,
          stripe_subscription_id: subId,
        }).eq("id", userId);
        console.log(`✅ checkout.session.completed → user ${userId} upgraded to ${tier}`);
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as any;
      const status = subscription.status;

      if (status === "active" || status === "trialing") {
        const tier = subscription.metadata?.tier;
        if (tier) {
          await supabase.from("users").update({ tier }).eq("stripe_subscription_id", subscription.id);
          console.log(`✅ subscription.updated → ${subscription.id} now ${tier}`);
        }
      } else if (status === "past_due" || status === "unpaid") {
        console.log(`⚠️  subscription ${subscription.id} is ${status}`);
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as any;
      await supabase.from("users").update({
        tier: "none",
        stripe_subscription_id: null,
      }).eq("stripe_subscription_id", subscription.id);
      console.log(`🚫 subscription.deleted → reverted to none`);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as any;
      console.log(`❌ invoice.payment_failed for customer ${invoice.customer}`);
      break;
    }

    case "invoice.paid": {
      const invoice = event.data.object as any;
      console.log(`💰 invoice.paid for customer ${invoice.customer}, amount: ${invoice.amount_paid}`);
      break;
    }

    default:
      console.log(`ℹ️  Unhandled event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
