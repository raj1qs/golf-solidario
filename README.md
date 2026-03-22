# Golf Solidario

Golf Solidario is a premium, impact-first golf society platform. It provides a luxurious digital experience for members to track their golf scores (Stableford format), enter high-stakes simulated draws, and automatically route a percentage of their entry fees directly to charitable foundations.

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS, Framer Motion, Lucide React
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Edge Storage)
- **Payments:** Stripe (Checkout, Customer Portal, Webhooks)

---

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env.local` file in the root of the project based on the following template. (Never commit actual secrets to version control).

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Price IDs (Generated using setup_stripe_prices.js)
STRIPE_PRICE_INITIATE_MONTHLY=price_...
STRIPE_PRICE_INITIATE_YEARLY=price_...
STRIPE_PRICE_PATRON_MONTHLY=price_...
STRIPE_PRICE_PATRON_YEARLY=price_...
STRIPE_PRICE_FOUNDER_MONTHLY=price_...
STRIPE_PRICE_FOUNDER_YEARLY=price_...
```

### 3. Database Configuration (Supabase)
Run the provided SQL script in your Supabase SQL Editor to configure the necessary tables, types, and security policies.

1. Open your Supabase Dashboard -> SQL Editor.
2. Copy the entire contents of `supabase_schema.sql` completely.
3. Run the query.

> **Note:** The `supabase_schema.sql` sets up the `users`, `scores`, and `charities` tables, along with Row Level Security (RLS) policies to ensure members can safely access and modify only their own data.

### 4. Admin Account Setup
To manage the platform, you need an Admin account.
1. Sign up normally on the platform via the `/auth` page.
2. Run the provided admin seed script to upgrade an email to the admin role:
   ```bash
   node seed_admin.js
   ```
   *(Ensure you update the email address inside `seed_admin.js` to match your registered test account before running).*

### 5. Stripe Products Setup
You can use the helper script to easily generate the required Subscription Products and Pricing Tiers directly into your Stripe account:

```bash
node setup_stripe_prices.js
```
The script will output the 6 Price IDs. Copy them into your `.env.local` file.

### 6. Stripe Webhook Listener (Local Development)
To process payments and subscription upgrades locally, you need to forward Stripe events to your local server. Make sure you have the [Stripe CLI](https://stripe.com/docs/stripe-cli) installed.

Run the listener in a background terminal:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
Copy the webhook signing secret it gives you (`whsec_...`) and place it in your `.env.local` as `STRIPE_WEBHOOK_SECRET`.

---

## 🛠 Running the Application

Once the environment is properly configured, you can start the development server:

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

- **Public Home:** `http://localhost:3000/`
- **Member Dashboard:** `http://localhost:3000/dashboard` *(Requires Authentication)*
- **Admin Society Control Center:** `http://localhost:3000/admin` *(Requires Authentication & Admin Role)*

---

## 🎨 Design System & Architecture
- **Glassmorphism & Gradients:** Employs soft, premium gradients (`bg-primary`, `bg-accent`) and blurred elements to establish a high-end "country club" aesthetic.
- **Micro-interactions:** Uses `framer-motion` for subtle hover states, enter animations, and layout transitions.
- **State Management:** Fully utilizes Next.js App Router server components and server actions (`"use server"`) securely bridging the gap between client and Supabase.
- **Scoring Vault Limit:** The system enforces a strict 5-round limit per user at the database level using server actions; adding a 6th round securely drops the oldest round.
