"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Lock, Unlock, ArrowRight, Zap, Heart } from "lucide-react";
import { signIn, signUp, autoSeedCharities } from "@/app/actions/auth";
import { getAllCharities } from "@/app/actions/charities";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const [charities, setCharities] = useState<any[]>([]);

  useEffect(() => {
    async function loadCharities() {
      let data = await getAllCharities();
      if (!data || data.length === 0) {
        // Auto-seed mock charities if none exist (PRD requirement validation)
        await autoSeedCharities();
        data = await getAllCharities();
      }
      if (data) setCharities(data);
    }
    loadCharities();
  }, []);

  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    setMessage(null);

    const action = isLogin ? signIn : signUp;
    const res = await action(formData);

    if (res?.error) {
      setError(res.error);
      setIsLoading(false);
    } else if (res && 'redirectTo' in res) {
      // Explicit client-side redirect for reliability
      router.push((res as any).redirectTo);
    } else if (res && 'success' in res) {
      setMessage((res as any).success);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-6 relative overflow-hidden">
      {/* Ambient Background Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary/5 blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent/5 blur-[120px]" />
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-surface/80 backdrop-blur-xl border border-border/50 rounded-3xl p-10 md:p-12 relative overflow-hidden shadow-xl shadow-primary/5 z-10"
      >
        {/* Top Accent */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary-glow to-primary" />
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary-glow/40 to-transparent" />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-10"
        >
          <div className="inline-flex flex-col items-center gap-0.5 mb-4">
            <span className="font-serif text-3xl tracking-[0.25em] text-foreground font-bold">GOLF</span>
            <span className="text-[9px] tracking-[0.45em] uppercase text-primary font-bold">SOLIDARIO</span>
          </div>
          <div className="flex items-center justify-center gap-2 mt-4">
            {isLogin ? <Lock className="w-3.5 h-3.5 text-primary/60" /> : <Unlock className="w-3.5 h-3.5 text-primary/60" />}
            <p className="text-text-muted text-[10px] tracking-[0.3em] uppercase font-semibold">
              {isLogin ? "Sign in to your account" : "Create your account"}
            </p>
          </div>
        </motion.div>

        {/* Error / Success */}
        {error && (
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/30 text-red-500 text-sm p-4 mb-6 rounded-xl">
            {error}
          </motion.div>
        )}
        {message && (
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-primary/10 border border-primary/30 text-primary text-sm p-4 mb-6 rounded-xl">
            {message}
          </motion.div>
        )}

        {/* Form */}
        <form action={handleSubmit} className="space-y-5">
          {!isLogin && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
              <label className="block text-[9px] uppercase tracking-[0.25em] text-text-muted font-bold mb-2">Full Legal Name</label>
              <input
                type="text"
                name="full_name"
                required
                className="w-full bg-background/80 border border-border/50 rounded-xl p-4 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-text-muted/40"
                placeholder="Ex. John Sterling"
              />
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <label className="block text-[9px] uppercase tracking-[0.25em] text-text-muted font-bold mb-2">Email Address</label>
            <input
              type="email"
              name="email"
              required
              className="w-full bg-background/80 border border-border/50 rounded-xl p-4 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-text-muted/40"
              placeholder="name@company.com"
            />
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <label className="block text-[9px] uppercase tracking-[0.25em] text-text-muted font-bold mb-2">Password</label>
            <input
              type="password"
              name="password"
              required
              className="w-full bg-background/80 border border-border/50 rounded-xl p-4 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-text-muted/40"
              placeholder="••••••••"
            />
          </motion.div>

          {!isLogin && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
              <label className="block text-[9px] uppercase tracking-[0.25em] text-text-muted font-bold mb-2 flex items-center gap-1.5"><Heart className="w-3 h-3 text-primary" /> Supported Foundation</label>
              <select
                name="charity_id"
                required
                defaultValue=""
                className="w-full bg-background/80 border border-border/50 rounded-xl p-4 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer appearance-none"
              >
                <option value="" disabled>Select a foundation to route 10% of your subscription...</option>
                {charities.map(c => (
                   <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </motion.div>
          )}

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-dark text-white py-4 rounded-full text-[10px] tracking-[0.25em] uppercase font-bold hover:bg-primary transition-all duration-300 disabled:opacity-50 mt-2 flex items-center justify-center gap-2 group btn-glow"
          >
            {isLoading ? (
              <span className="animate-pulse">Processing...</span>
            ) : (
              <>
                {isLogin ? "Sign In" : "Create Account"}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </motion.button>
        </form>

        {/* Toggle */}
        <div className="mt-8 text-center border-t border-border/30 pt-6">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(null); setMessage(null); }}
            className="text-[10px] tracking-[0.2em] uppercase text-text-muted hover:text-primary transition-colors font-medium"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </motion.div>

      {/* Return Link */}
      <motion.a
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        href="/"
        className="mt-8 text-[10px] tracking-[0.25em] uppercase text-text-muted hover:text-foreground transition-colors z-10"
      >
        Return to Home
      </motion.a>
    </div>
  );
}
