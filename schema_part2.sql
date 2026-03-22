CREATE TYPE verification_status AS ENUM ('pending_upload', 'pending_review', 'approved', 'rejected');

-- 1. Draws Table
CREATE TABLE public.draws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drawn_numbers INT[] NOT NULL,
  total_pool NUMERIC DEFAULT 0,
  jackpot_rolled_over NUMERIC DEFAULT 0,
  executed_at TIMESTAMPTZ DEFAULT NOW(),
  executed_by UUID REFERENCES auth.users(id)
);

-- 2. Winners Table (Associates Users to Draws based on strict logic matching)
CREATE TABLE public.winners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draw_id UUID REFERENCES public.draws(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  match_tier INT NOT NULL CHECK (match_tier IN (3, 4, 5)),
  payout_amount NUMERIC NOT NULL,
  status verification_status DEFAULT 'pending_upload',
  proof_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.winners ENABLE ROW LEVEL SECURITY;

-- Security Policies
-- Draws: Public read
CREATE POLICY "Public read draws" ON public.draws FOR SELECT USING (true);

-- Winners:
-- Users can strictly read their own winning rows to see if they won.
CREATE POLICY "Users read own wins" ON public.winners FOR SELECT USING (auth.uid() = user_id);
-- Users can strictly update their own winning rows (e.g. uploading proof)
CREATE POLICY "Users upload proof" ON public.winners FOR UPDATE USING (auth.uid() = user_id);

-- Admins: Global CRUD Access over winners to Approve/Reject
CREATE POLICY "Admins global access winners" ON public.winners FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE public.users.id = auth.uid() AND public.users.role = 'admin')
);
