-- Core Types
CREATE TYPE user_role AS ENUM ('member', 'admin');
CREATE TYPE subscription_tier AS ENUM ('none', 'initiate', 'patron', 'founder');

-- 1. Charities Table
CREATE TABLE public.charities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  goal_amount NUMERIC DEFAULT 0,
  raised_amount NUMERIC DEFAULT 0,
  active_patrons INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Initial Mock Charities
INSERT INTO public.charities (name, category, description, goal_amount) VALUES
('Global Education Trust', 'Education', 'Providing elite coaching to underserved youth communities worldwide.', 50000),
('Ocean Conservation Base', 'Environment', 'Protecting marine life and restoring compromised coastal ecosystems.', 40000),
('Veterans Sporting Foundation', 'Community', 'Rehabilitating veterans through structured sports and golf therapy programs.', 20000),
('Youth Golf Initiative', 'Sports', 'Providing equipment and access to premium courses for young aspiring athletes.', 35000);

-- 2. Users Table (Tied to Supabase Auth)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role user_role DEFAULT 'member',
  tier subscription_tier DEFAULT 'none',
  charity_id UUID REFERENCES public.charities(id),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  lifetime_winnings NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Scores Table (Stableford Golf Scores)
CREATE TABLE public.scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  score INT NOT NULL CHECK (score >= 1 AND score <= 45),
  date_played DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;

-- Security Policies
-- Charities: Read-only for everyone
CREATE POLICY "Public read charities" ON public.charities FOR SELECT USING (true);

-- Users: Can only read/update their own profile
CREATE POLICY "Users read own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Scores: Secure CRUD operations for the owner
CREATE POLICY "Users read own scores" ON public.scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own scores" ON public.scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own scores" ON public.scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own scores" ON public.scores FOR DELETE USING (auth.uid() = user_id);

-- Trigger Profile Creation on Auth Signup
CREATE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
