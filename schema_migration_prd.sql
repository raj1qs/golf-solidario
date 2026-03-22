-- ═══════════════════════════════════════════════════════════════
-- Migration: PRD Sections 07, 08, 09 — Missing Features
-- Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- 1. Add charity_percentage column to users (default 10, users can increase)
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS charity_percentage INT DEFAULT 10 CHECK (charity_percentage >= 10 AND charity_percentage <= 100);

-- 2. Add image_url and featured flag to charities
ALTER TABLE public.charities ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE public.charities ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

-- 3. Add events table for charity golf days / upcoming events
CREATE TABLE IF NOT EXISTS public.charity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  charity_id UUID NOT NULL REFERENCES public.charities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.charity_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read charity events" ON public.charity_events FOR SELECT USING (true);
CREATE POLICY "Admins manage charity events" ON public.charity_events FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);

-- 4. Add donations table for independent donations (not tied to gameplay)
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  charity_id UUID NOT NULL REFERENCES public.charities(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL CHECK (amount > 0),
  stripe_payment_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own donations" ON public.donations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own donations" ON public.donations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage donations" ON public.donations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);

-- 5. Add created_at to draws table if it doesn't have it (it uses executed_at)
-- The code references 'created_at' but schema uses 'executed_at'. Add alias or column:
ALTER TABLE public.draws ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 6. Mark some charities as featured for the homepage spotlight
UPDATE public.charities SET featured = true WHERE name IN ('Global Education Trust', 'Ocean Conservation Base');

-- 7. Add admin insert policy for draws (needed for publishing draws)
CREATE POLICY "Admins insert draws" ON public.draws FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);

-- 8. Add admin insert policy for winners
CREATE POLICY "Admins insert winners" ON public.winners FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);

-- 9. Allow admins to manage charities (insert, update, delete)
CREATE POLICY "Admins manage charities" ON public.charities FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);

-- 10. Update RLS on scores to allow admin read/update/delete
CREATE POLICY "Admins manage scores" ON public.scores FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);

-- 11. Allow users to update their own scores
CREATE POLICY "Users update own scores" ON public.scores FOR UPDATE USING (auth.uid() = user_id);

-- 12. Allow admins to read all users
CREATE POLICY "Admins read all users" ON public.users FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);

-- 13. Allow admins full CRUD on users
CREATE POLICY "Admins manage users" ON public.users FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
