"use client";

import { useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Heart, Trophy, LogOut, CheckCircle2, Plus, UploadCloud,
  Zap, Crown, ArrowRight, Home, Globe, Calendar, DollarSign,
  Clock, TrendingUp, BarChart3, Shield, Menu, X, ArrowUpRight, Search, CreditCard, LayoutGrid, FileSearch
} from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { addScore, updateScore, deleteScore } from "@/app/actions/scores";
import { createClient } from "@/utils/supabase/client";
import { submitVerificationProof } from "@/app/actions/verifications";
import { updateCharityPercentage, makeDonation } from "@/app/actions/charities";
import { useToast } from "@/app/components/Toast";
import { createPortalSession } from "@/app/actions/stripe";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface DashboardProps {
  user: Record<string, any>;
  profile: Record<string, any>;
  initialScores: Record<string, any>[];
  initialWins: Record<string, any>[];
  subscriptionDetails: Record<string, any> | null;
  drawsEntered: number;
  lastDrawDate: string | null;
}

// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" as any }
  })
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

export default function DashboardClient({
  user, profile, initialScores, initialWins,
  subscriptionDetails, drawsEntered, lastDrawDate
}: DashboardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scoreSuccess, setScoreSuccess] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  
  // Score form state
  const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const { toast } = useToast();

  const resetForm = () => {
    setEditingScoreId(null);
    setScoreInput("");
    setDateInput("");
    setError(null);
  };

  async function handleSubmitScore(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setScoreSuccess(false);

    const formData = new FormData();
    formData.append("score", scoreInput);
    formData.append("date", dateInput);

    let res;
    if (editingScoreId) {
      res = await updateScore(editingScoreId, formData);
    } else {
      res = await addScore(formData);
    }

    if (res?.error) {
      setError(res.error);
      toast("error", "Vault Access Denied", res.error);
    } else {
      resetForm();
      setScoreSuccess(true);
      toast("success", editingScoreId ? "Entry Updated" : "Entry Secured", "Your round has been cataloged in the society vault.");
      router.refresh();
      setTimeout(() => setScoreSuccess(false), 3000);
    }
    setIsLoading(false);
  }

  async function handleDeleteScore() {
    if (!editingScoreId) return;
    setIsLoading(true);
    
    const res = await deleteScore(editingScoreId);
    if (res?.error) {
      setError(res.error);
      toast("error", "Removal Failed", res.error);
    } else {
      resetForm();
      toast("success", "Record Cleared", "The round has been expunged from your history.");
      router.refresh();
    }
    setIsLoading(false);
  }

  async function handleUploadProof(e: React.ChangeEvent<HTMLInputElement>, winId: string) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const fileExt = file.name.split('.').pop();
    const timestamp = new Date().getTime();
    const fileName = `${user.id}-${timestamp}.${fileExt}`;

    const { error: uploadError } = await supabase.storage.from('verifications').upload(fileName, file);
    if (uploadError) {
      setError(uploadError.message);
      toast("error", "Transmission Failed", uploadError.message);
      setIsLoading(false);
      return;
    }

    const { data: publicData } = supabase.storage.from('verifications').getPublicUrl(fileName);

    const res = await submitVerificationProof(winId, publicData.publicUrl);
    if (res?.error) {
      setError(res.error);
      toast("error", "Registry Error", res.error);
    } else {
      toast("success", "Proof Transmitted", "Our wardens are verifying your match results.");
    }
    setIsLoading(false);
  }

  const scores = useMemo(() => {
    const list = initialScores || [];
    return [...list]
      .sort((a, b) => {
        const da = new Date(String(a.date_played)).getTime();
        const db = new Date(String(b.date_played)).getTime();
        if (db !== da) return db - da;
        const ca = a.created_at ? new Date(String(a.created_at)).getTime() : 0;
        const cb = b.created_at ? new Date(String(b.created_at)).getTime() : 0;
        return cb - ca;
      })
      .slice(0, 5);
  }, [initialScores]);
  const wins = initialWins || [];
  const userInitial = user?.email?.charAt(0)?.toUpperCase() || "G";

  // Separate wins by status
  const pendingWins = wins.filter(w => w.status === 'pending_upload' || w.status === 'pending_review');
  const completedWins = wins.filter(w => w.status === 'approved' || w.status === 'paid');
  const totalWon = wins.filter(w => w.status !== 'rejected').reduce((acc, w) => acc + Number(w.payout_amount || 0), 0);
  
  // Calculate impact
  const totalImpact = scores.length * 50; // Mock calculation: 50 INR per round played
  const charityRaised = profile?.charities?.raised_amount || 0;

  // Contribution percentage
  const contributionPct = profile?.tier === 'founder' ? '~17%' : '10%';
  const nextDrawDate = (() => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return next.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  })();

  return (
    <div className="min-h-screen bg-[#F0F2ED] text-primary selection:bg-primary/10 selection:text-primary">
      {/* ═══ FLOATING PREMIUM NAVIGATION ═══ */}
      <div className="fixed top-6 left-0 w-full z-[100] px-6">
        <div className="max-w-5xl mx-auto">
          <motion.nav 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-nav rounded-2xl px-6 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-serif text-lg font-bold shadow-lg shadow-primary/20">
                {userInitial}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs uppercase tracking-[0.2em] font-bold text-primary/40 leading-none mb-1">Society Member</div>
                <div className="text-sm font-serif font-bold text-primary truncate max-w-[150px]">{user?.email?.split('@')[0]}</div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-8">
              {[
                { label: "Home", href: "/", icon: <Home className="w-4 h-4" /> },
                { label: "Foundations", href: "/charities", icon: <Globe className="w-4 h-4" /> },
                profile?.role === 'admin' ? { label: "Command", href: "/admin", icon: <Shield className="w-4 h-4" /> } : null
              ].filter(Boolean).map((link: any) => (
                <a key={link.href} href={link.href} className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary/60 hover:text-primary transition-all flex items-center gap-2 group">
                  <span className="group-hover:scale-110 transition-transform">{link.icon}</span>
                  {link.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => signOut()}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/5 text-red-600 text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-red-500/10 transition-all border border-red-500/10"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
              <button className="md:hidden p-2 text-primary" onClick={() => setIsNavOpen(!isNavOpen)}>
                {isNavOpen ? <X /> : <Menu />}
              </button>
            </div>
          </motion.nav>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 pt-32 pb-24">
        
        {/* ═══ IMPACT-FIRST HERO ═══ */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 gap-12 items-end">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[10px] uppercase tracking-[0.2em] font-bold text-primary/60">
                <Activity className="w-3 h-3" /> Society Member Dashboard
              </div>
              <h1 className="text-5xl md:text-6xl font-serif text-primary leading-[1.1]">
                Your Impact, <br />
                <span className="text-primary/40 italic">In Every Swing.</span>
              </h1>
              <p className="max-w-md text-primary/60 font-medium leading-relaxed">
                By maintaining your rounds in the vault, you are actively sustaining the elite foundations of our curated charity network.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-primary text-white rounded-3xl p-8 relative overflow-hidden shadow-2xl shadow-primary/20"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
              <div className="relative z-10">
                <div className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/50 mb-2">Total Philanthropic Value</div>
                <div className="text-4xl font-serif mb-6 flex items-baseline gap-2">
                  ₹{Number(charityRaised).toLocaleString()}
                  <span className="text-xs font-sans text-white/40 tracking-widest font-bold">INR</span>
                </div>
                <div className="flex items-center justify-between pt-6 border-t border-white/10">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-primary bg-surface-alt" />
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-primary bg-primary-light flex items-center justify-center text-[10px] font-bold">
                      +12
                    </div>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-white/80">
                    Active Patrons
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ═══ CORE SOCIETY ANALYTICS ═══ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {[
            { label: "Membership", value: (profile?.tier === 'none' ? "Inactive" : profile?.tier) || "Active", sub: "Standard Tier", icon: <Shield className="w-5 h-5" />, glow: "shadow-blue-500/10" },
            { label: "Draws Entered", value: drawsEntered, sub: "Historical", icon: <Trophy className="w-5 h-5" />, glow: "shadow-accent/10" },
            { label: "Winnings", value: `₹${totalWon}`, sub: "Total Secured", icon: <Zap className="w-5 h-5" />, glow: "shadow-yellow-500/10" },
            { label: "Foundation", value: (profile?.charities as any)?.name?.split(' ')[0] || "None", sub: "Primary Routing", icon: <Heart className="w-5 h-5" />, glow: "shadow-red-500/10" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              custom={i}
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              className={`glass-card rounded-[2rem] p-6 hover-lift relative group transition-all duration-500 ${stat.glow}`}
            >
              <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                {stat.icon}
              </div>
              <div className="text-[9px] uppercase tracking-[0.25em] font-bold text-primary/40 mb-1">{stat.label}</div>
              <div className="text-xl font-serif font-bold text-primary capitalize">{stat.value}</div>
              <div className="text-[10px] text-primary/30 mt-1 font-medium">{stat.sub}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* ═══ THE SCORING VAULT ═══ */}
          <div className="lg:col-span-8 space-y-8">
            <motion.section 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-black/[0.02] border border-white relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-[80px]" />
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 relative z-10">
                <div>
                  <h2 className="text-2xl font-serif font-bold flex items-center gap-3">
                    <Shield className="w-6 h-6 text-primary" /> The Scoring Vault
                  </h2>
                  <p className="text-sm text-primary/50 mt-1">Your latest 5 high-priority rounds currently in rotation.</p>
                </div>
                <div className="flex items-center gap-3 bg-surface-alt/50 p-2 rounded-2xl border border-border/20">
                  <div className="px-4 py-2 bg-white rounded-xl shadow-sm text-center min-w-[80px]">
                    <div className="text-[8px] uppercase tracking-widest font-bold text-primary/30">Next Draw</div>
                    <div className="text-xs font-bold text-primary">{nextDrawDate}</div>
                  </div>
                  <div className="px-4 py-2 bg-white rounded-xl shadow-sm text-center min-w-[80px]">
                    <div className="text-[8px] uppercase tracking-widest font-bold text-primary/30">Registry</div>
                    <div className="text-xs font-bold text-primary">{scores.length}/5</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-12 relative z-10">
                {scores.map((s, i) => (
                  <motion.div
                    key={s.id as string}
                    whileHover={{ y: -5 }}
                    onClick={() => {
                      setEditingScoreId(s.id as string);
                      setScoreInput(String(s.score));
                      setDateInput(s.date_played as string);
                    }}
                    className={`aspect-square rounded-[2rem] p-5 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${editingScoreId === s.id ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-105' : 'bg-surface-alt/40 border-2 border-transparent hover:border-primary/10'}`}
                  >
                    <div className={`text-3xl font-serif font-bold mb-1 ${editingScoreId === s.id ? 'text-white' : 'text-primary'}`}>
                      {s.score as number}
                    </div>
                    <div className={`text-[9px] uppercase tracking-widest font-bold ${editingScoreId === s.id ? 'text-white/60' : 'text-primary/30'}`}>
                      {(s.date_played as string).split('-').slice(1).join('/')}
                    </div>
                  </motion.div>
                ))}
                
                {[...Array(Math.max(0, 5 - scores.length))].map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square rounded-[2rem] border-2 border-dashed border-border/30 flex items-center justify-center text-primary/20">
                    <Plus className="w-6 h-6" />
                  </div>
                ))}
              </div>

              {/* Action Panel */}
              <div className="bg-surface-alt/30 border border-primary/5 rounded-[2rem] p-8 md:p-10 relative z-10">
                <form onSubmit={handleSubmitScore} className="space-y-8">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs uppercase tracking-[0.3em] font-black text-primary/40">
                      {editingScoreId ? "Modify Round" : "Catalog New Round"}
                    </h3>
                    {editingScoreId && (
                      <button type="button" onClick={resetForm} className="text-[10px] uppercase tracking-widest font-bold text-red-500 hover:underline">Discard Edit</button>
                    )}
                  </div>
                  
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="block text-[10px] font-bold text-primary/60 uppercase tracking-widest">Stableford Score</label>
                      <input 
                        type="number" 
                        value={scoreInput}
                        onChange={(e) => setScoreInput(e.target.value)}
                        min="1" max="45"
                        placeholder="Points (e.g. 36)"
                        className="w-full bg-white border border-border/50 rounded-2xl px-6 py-4 text-xl font-serif focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                        required
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="block text-[10px] font-bold text-primary/60 uppercase tracking-widest">Authentication Date</label>
                      <input 
                        type="date" 
                        value={dateInput}
                        onChange={(e) => setDateInput(e.target.value)}
                        className="w-full bg-white border border-border/50 rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all shadow-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    {editingScoreId ? (
                      <>
                        <button type="button" onClick={handleDeleteScore} className="flex-1 py-4 bg-red-500/5 text-red-500 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-black hover:bg-red-500/10 transition-all border border-red-500/20">
                          Delete Record
                        </button>
                        <button type="submit" disabled={isLoading} className="flex-[2] py-4 bg-primary text-white rounded-2xl text-[10px] uppercase tracking-[0.2em] font-black hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                          {isLoading ? "Synchronizing..." : "Authorize Update"}
                        </button>
                      </>
                    ) : (
                      <button type="submit" disabled={isLoading} className="w-full py-5 bg-primary text-white rounded-2xl text-[11px] uppercase tracking-[0.3em] font-black hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 btn-glow">
                        {isLoading ? "Securing Entry..." : <><Plus className="w-4 h-4" /> Finalize Vault Submission</>}
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </motion.section>

            {/* Impact History */}
            {completedWins.length > 0 && (
              <motion.section 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border/40" />
                  <h2 className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/30">Historical Success</h2>
                  <div className="h-px flex-1 bg-border/40" />
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  {completedWins.map(win => (
                    <div key={win.id as string} className="bg-white rounded-3xl p-6 border border-border/20 flex items-center justify-between group hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-accent/5 flex items-center justify-center text-accent">
                          <Trophy className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-primary">Tier {win.match_tier} Victory</div>
                          <div className="text-[10px] text-primary/40 uppercase tracking-widest">{new Date(win.created_at as string).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-serif font-bold text-primary">₹{win.payout_amount}</div>
                        <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-green-500">Secured</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </div>

          {/* ═══ PRIVATE SOCIETY PORTAL ═══ */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Membership Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-primary-dark text-white rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24 blur-3xl opacity-50" />
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-12">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-bold border border-white/20 capitalize ${profile?.role === 'admin' ? 'bg-accent/20 text-accent border-accent/40' : 'bg-white/5 text-white/60'}`}>
                    {profile?.role || "Member"}
                  </div>
                </div>

                <div className="space-y-1 mb-8">
                  <div className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/30">Tier Designation</div>
                  <div className="text-3xl font-serif font-bold uppercase tracking-wider">{profile?.tier || "NONE"}</div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div>
                    <div className="text-[8px] uppercase tracking-[0.2em] font-bold text-white/30 mb-1">Status</div>
                    <div className="text-xs font-bold text-white/90">Validated</div>
                  </div>
                  <div>
                    <div className="text-[8px] uppercase tracking-[0.2em] font-bold text-white/30 mb-1">Routing</div>
                    <div className="text-xs font-bold text-white/90">{contributionPct || "10%"} Fixed</div>
                  </div>
                </div>

                <form action={createPortalSession}>
                  <button type="submit" disabled={!profile?.stripe_customer_id} className="w-full py-4 bg-white text-primary rounded-2xl text-[10px] uppercase tracking-[0.2em] font-black hover:bg-surface-alt transition-all disabled:opacity-40">
                    {profile?.stripe_customer_id ? "Billing Access" : "No Identity Setup"}
                  </button>
                </form>
              </div>
            </motion.div>

            {/* Philanthropic Portfolio */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-[2.5rem] p-8 border border-border/20 shadow-xl shadow-black/[0.02]"
            >
              <h3 className="text-lg font-serif font-bold mb-6 flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" /> Impact Portfolio
              </h3>
              
              <div className="bg-surface-alt/50 rounded-3xl p-6 border border-border/20 mb-6 group hover:border-primary/20 transition-all transition-duration-500">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center font-serif text-xl font-bold text-primary group-hover:scale-110 transition-transform transition-duration-500">
                    {profile?.charities?.name?.[0] || 'G'}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary/30 leading-none mb-1">Foundation Selection</div>
                    <div className="text-sm font-bold text-primary truncate">{profile?.charities?.name || 'No Selection Made'}</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-[9px] uppercase tracking-widest font-black text-primary/40 mb-2">
                      <span>Society Allocation</span>
                      <span className="text-primary font-bold">{profile?.charity_percentage || 10}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-border/20 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${profile?.charity_percentage || 10}%` }}
                        className="h-full bg-primary"
                      />
                    </div>
                  </div>
                  <a href="/charities" className="flex items-center justify-between text-[9px] uppercase tracking-widest font-black text-primary border-t border-border/20 pt-4 hover:gap-2 transition-all">
                    Re-Align Portfolio <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {profile?.charities && (
                <div className="space-y-4">
                  <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary/40 text-center">Spontaneous Donation</div>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      id="don-amt"
                      placeholder="INR"
                      className="w-full bg-surface-alt/50 border border-border/20 rounded-xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-primary transition-all"
                    />
                    <button 
                      onClick={async () => {
                        const el = document.getElementById('don-amt') as HTMLInputElement;
                        const amt = parseInt(el.value);
                        if (!amt) return toast("error", "Invalid Amount", "Specify a valid contribution.");
                        const res = await makeDonation(profile?.charities?.id, amt);
                        if (res.success) {
                          toast("success", "Impact Secured", `₹${amt} routed successfully.`);
                          el.value = '';
                        }
                      }}
                      className="px-6 py-3 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-dark transition-all"
                    >
                      Route
                    </button>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Verification Queue (Alert style) */}
            <AnimatePresence>
              {pendingWins.map(win => (
                <motion.div 
                  key={win.id as string}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-accent/5 border-2 border-accent/20 rounded-[2.5rem] p-8 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full -mr-12 -mt-12 blur-2xl" />
                  <Trophy className="w-8 h-8 text-accent mb-4" />
                  <h3 className="text-xl font-serif font-bold text-primary mb-2">Claim Your Payout</h3>
                  <p className="text-xs text-primary/60 leading-relaxed mb-6">
                    A match has been confirmed for <span className="font-bold text-primary">₹{win.payout_amount}</span>. Submit proof to unlock funds.
                  </p>
                  
                  {win.status === 'pending_upload' ? (
                    <div className="space-y-4">
                      <div className="relative group">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => handleUploadProof(e, win.id as string)}
                          className="absolute inset-0 opacity-0 cursor-pointer z-10"
                        />
                        <div className="w-full py-4 bg-accent text-white rounded-2xl text-[10px] uppercase tracking-widest font-black text-center group-hover:bg-accent-dark transition-all">
                          Upload Round Evidence
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full py-4 px-4 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-center gap-3">
                      <Clock className="w-4 h-4 text-primary/40" />
                      <span className="text-[10px] uppercase tracking-widest font-black text-primary/60">Awaiting Verification</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* ═══ MOBILE NAV OVERLAY ═══ */}
      <AnimatePresence>
        {isNavOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/95 backdrop-blur-3xl z-[200] flex flex-col items-center justify-center p-12"
          >
            <button className="absolute top-8 right-8 p-3 text-primary" onClick={() => setIsNavOpen(false)}>
              <X className="w-8 h-8" />
            </button>
            <div className="space-y-12 text-center text-3xl font-serif">
              <motion.a whileHover={{ x: 10 }} href="/" className="block">The Society</motion.a>
              <motion.a whileHover={{ x: 10 }} href="/charities" className="block text-primary/40 hover:text-primary">Foundations</motion.a>
              {profile?.role === 'admin' && <motion.a whileHover={{ x: 10 }} href="/admin" className="block text-primary/40 hover:text-primary">Command</motion.a>}
              <motion.button whileHover={{ x: 10 }} onClick={() => signOut()} className="block text-red-500 font-sans text-xl uppercase tracking-[0.3em] font-black">Expunge Session</motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
