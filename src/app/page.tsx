"use client";

import { motion, useScroll, useTransform, useInView, useMotionValue, useSpring, useMotionTemplate, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";
import { 
  Users, Trophy, Heart, ShieldCheck, Zap, Globe, Home, Shield, LogOut, ArrowRight, Menu, X, ArrowUpRight, Activity, TrendingUp, BarChart3, Star, Target, CheckCircle2, Navigation, Shield as ShieldIcon, ArrowDown, Award, Globe as GlobeIcon, Lock, Unlock
} from "lucide-react";
import Image from "next/image";
import { useRef, useState, useEffect, useCallback } from "react";
import { createCheckoutSession } from "@/app/actions/stripe";
import { getAllCharities } from "@/app/actions/charities";

function GolfSolidarioLogo({ light = false }: { light?: boolean }) {
  const word = "SOLIDARIO";

  return (
    <a href="/" className="logo-group relative cursor-pointer group flex items-center justify-center pt-1 w-36">
      <div className="relative flex flex-col">
        <span className={`text-[9px] tracking-[0.35em] uppercase font-bold leading-none ${light ? "text-white/60" : "text-primary/50"}`}>
          GOLF
        </span>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.05 } }
          }}
          className={`flex font-serif text-[1.5rem] tracking-[0.08em] font-bold leading-[1] mt-0.5 ${light ? "text-white" : "text-foreground"}`}
        >
          {word.split("").map((char, index) => (
            <motion.span
              key={index}
              variants={{
                hidden: { opacity: 0, y: 6 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.div>

        {/* Wide sweeping trajectory swoosh — appears on hover */}
        <svg
          className="absolute -top-3 left-0 w-[120%] h-6 pointer-events-none overflow-visible"
          viewBox="0 0 160 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          {/* Filled swoosh arc — wide start, tapers to sharp point */}
          <path
            className="logo-swoosh"
            d="M 0 22 C 20 22 40 2 80 2 C 110 2 135 10 155 5 C 140 8 110 -2 80 -2 C 40 -2 15 18 0 22 Z"
            fill={light ? "rgba(255,255,255,0.9)" : "var(--primary)"}
          />
        </svg>
      </div>
    </a>
  );
}

/* ──────────────────────────────────────────────
   Floating Glass Pill Navbar
   ────────────────────────────────────────────── */
function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });

    // Single supabase check for user
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUser(data.user);
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`absolute top-0 left-0 right-0 z-[100] transition-all duration-700 ease-in-out px-6 lg:px-12 py-6 ${scrolled ? 'bg-primary-dark/80 backdrop-blur-xl border-b border-white/10 shadow-lg py-4 fixed' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo Section */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
           <GolfSolidarioLogo light={!scrolled && true} />
        </motion.div>

        {/* Navigation Links */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="hidden md:flex items-center gap-10">
          {[
            { label: "How It Works", href: "#how-it-works" },
            { label: "Foundations", href: "#foundations" },
            { label: "Membership", href: "#membership" }
          ].map((link, i) => (
            <a 
              key={link.label} 
              href={link.href} 
              className="text-[11px] uppercase tracking-[0.2em] font-bold text-white/70 hover:text-white transition-all relative group"
            >
              {link.label}
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-white transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100" />
            </a>
          ))}
        </motion.div>

        {/* Portal Access */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="flex items-center gap-5">
          {user ? (
            <a href="/dashboard" className="flex items-center gap-2 px-2 py-1.5 rounded-full bg-white/10 border border-white/15 hover:bg-white/20 transition-all duration-300 group">
              <div className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center text-sm font-serif font-bold">
                {user.email[0].toUpperCase()}
              </div>
              <span className="hidden md:inline text-[10px] uppercase tracking-[0.15em] font-bold text-white/90 pl-1 pr-2">Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 text-white/50 group-hover:text-white group-hover:translate-x-0.5 transition-all duration-300 mr-1" />
            </a>
          ) : (
            <div className="hidden md:flex items-center gap-4">
               <a href="/auth" className="text-[10px] uppercase tracking-[0.2em] font-bold text-white hover:text-white/80 transition-colors">
                  Sign In
               </a>
               <a href="/auth" className="px-6 py-2.5 rounded-full bg-white text-primary text-[10px] uppercase tracking-[0.25em] font-black shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                  Join Now
               </a>
            </div>
          )}
          
          <button className="md:hidden text-white hover:opacity-80 transition-opacity" onClick={() => setIsMenuOpen(!isMenuOpen)}>
             {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </motion.div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden absolute top-full left-0 w-full bg-primary-dark/95 backdrop-blur-xl border-t border-white/10 overflow-hidden"
          >
             <div className="p-6 space-y-6">
                {[
                  { label: "How It Works", href: "#how-it-works" },
                  { label: "Foundations", href: "#foundations" },
                  { label: "Membership", href: "#membership" }
                ].map(link => (
                  <a key={link.label} href={link.href} onClick={() => setIsMenuOpen(false)} className="block text-sm uppercase tracking-[0.2em] font-bold text-white/80 border-b border-white/10 pb-4">
                    {link.label}
                  </a>
                ))}
                {!user ? (
                   <div className="flex flex-col gap-4 pt-2">
                      <a href="/auth" className="block w-full py-4 bg-white/10 border border-white/20 text-white text-center rounded-2xl text-[11px] uppercase tracking-[0.3em] font-black">
                        Sign In
                      </a>
                      <a href="/auth" className="block w-full py-4 bg-white text-primary text-center rounded-2xl text-[11px] uppercase tracking-[0.3em] font-black shadow-lg">
                        Join Now
                      </a>
                   </div>
                ) : (
                   <a href="/dashboard" className="block w-full py-4 bg-white text-primary text-center rounded-2xl text-[11px] uppercase tracking-[0.3em] font-black shadow-lg">
                     Go to Dashboard
                   </a>
                )}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ──────────────────────────────────────────────
   Hero Section — Full-bleed + Mouse Parallax
   ────────────────────────────────────────────── */
function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  // Image parallax: moves opposite to cursor
  const imgX = useTransform(smoothX, [-0.5, 0.5], [15, -15]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  // Gradient overlay shifts with cursor
  const gradX = useTransform(smoothX, [-0.5, 0.5], [40, 60]);
  const gradY = useTransform(smoothY, [-0.5, 0.5], [40, 60]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-screen w-full overflow-hidden cursor-default hero-parallax-container"
    >
      {/* BG Image with parallax + zoom */}
      <motion.div
        style={{ x: imgX, y: imgY }}
        className="absolute inset-[-30px] hero-zoom-target"
      >
        <Image
          src="/images/home.png"
          alt="Premium golf course at sunrise with golf club and ball"
          fill
          className="object-cover"
          priority
          quality={100}
          sizes="100vw"
          style={{ animation: 'scaleHero 20s ease-in-out infinite alternate' }}
        />
      </motion.div>

      {/* Stronger sidebar gradient for text pop */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: "linear-gradient(to right, rgba(0,0,0,0.75), rgba(0,0,0,0.4), rgba(0,0,0,0.1))"
        }}
      />

      {/* Dynamic gradient overlay — follows cursor */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: useMotionTemplate`radial-gradient(ellipse at ${gradX}% ${gradY}%, transparent 20%, rgba(10,46,31,0.55) 80%)`
        }}
      />

      {/* Bottom gradient for text contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

      {/* ── HERO TEXT CONTENT ── */}
      <div className="absolute inset-0 flex flex-col justify-end pb-28 md:pb-32 px-8 md:px-16 lg:px-24 z-20">
        <div className="max-w-3xl mt-32 md:mt-48">

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="text-white text-[2.8rem] md:text-[4rem] lg:text-[5.5rem] font-serif leading-[1.05] tracking-[-0.02em] mb-6"
          >
            Track Your Legacy.
            <br />
            <span className="text-white/80 italic font-light">
              Fund Change Through
            </span>
            <br />
            <span className="text-white/80 italic font-light">
              Every Game.
            </span>
          </motion.h1>

          {/* Sub-copy */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-white/60 text-base md:text-lg font-light max-w-lg leading-relaxed mb-10"
          >
            A members-only platform where every Stableford round funds real-world change — and earns you a shot at life-changing monthly prizes.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-start gap-4"
          >
            <a
              href="/auth"
              className="bg-white text-primary-dark px-10 py-4 rounded-full text-xs tracking-[0.2em] font-bold uppercase btn-glow hover:bg-white hover:text-primary-dark transition-all duration-300 flex items-center gap-2 group"
              style={{ animation: 'pulse-soft 3s ease-in-out infinite' }}
            >
              <Zap className="w-4 h-4 text-primary group-hover:animate-pulse" />
              Join the Club
            </a>
            <a
              href="#foundations"
              className="bg-white/5 border border-white/20 text-white/85 px-10 py-4 rounded-full text-xs tracking-[0.2em] font-bold uppercase hover:bg-white/10 transition-all duration-300"
            >
              Explore Foundations
            </a>
          </motion.div>
        </div>

        {/* Minimal Stat Overlay (Bottom-Right) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="absolute bottom-12 right-8 md:right-16 text-right z-20 pointer-events-none"
        >
          <div className="flex flex-col gap-1.5 opacity-60">
            <div className="text-[10px] tracking-[0.2em] uppercase font-bold text-white">₹32,500 raised this month</div>
            <div className="text-[10px] tracking-[0.2em] uppercase font-bold text-white">1,248 active patrons</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════ */

function HowItWorksSection({ archImageY, architectureRef }: any) {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const steps = [
    { icon: <Activity className="w-5 h-5" />, title: "Establish Your Base", desc: "Select your tier. 10% goes to charity, the rest funds the prize pool.", isPrimary: false },
    { icon: <Target className="w-5 h-5" />, title: "Log Scores", desc: "Input Stableford scores. Your latest 5 rounds become draw numbers.", isPrimary: true },
    { icon: <Trophy className="w-5 h-5" />, title: "Win & Give", desc: "Match 3, 4 or 5 numbers. Payouts up to ₹25,000 monthly.", isPrimary: false },
  ];

  return (
    <section id="how-it-works" ref={architectureRef} className="relative py-28 md:py-40 px-6 bg-surface-alt overflow-hidden z-10">

      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 mb-24">

          {/* Left: Dynamic Parallax Image */}
          <motion.div style={{ y: archImageY }} className="w-full lg:w-[45%] relative">
            <div className={`relative rounded-3xl overflow-hidden shadow-2xl shadow-primary/8 transition-transform duration-700 ease-out ${hoveredStep !== null ? 'scale-[1.02]' : 'scale-100'}`}>
              <Image
                src="/images/architechture.png"
                alt="Architectural view of golf course"
                width={700} height={700}
                className="object-cover w-full scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hero-dark/60 via-transparent to-transparent" />

              {/* Dynamic Overlay tied to steps */}
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <motion.div
                  key={hoveredStep}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-black/40 backdrop-blur-md rounded-2xl px-5 py-3 border border-white/20"
                >
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-glow opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-glow"></span>
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-white font-semibold flex items-center gap-2">
                      {hoveredStep === 0 && "Tier verified → Base set"}
                      {hoveredStep === 1 && "Live round → Score logged"}
                      {hoveredStep === 2 && "Draw match → ₹5,000 Won"}
                    </span>
                  </div>
                </motion.div>

                {/* Live Jackpot card remains */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 }}
                  className="glass-card rounded-xl px-5 py-4 shadow-xl shrink-0 ml-4 hidden md:block"
                >
                  <div className="text-[9px] tracking-[0.3em] uppercase text-primary font-bold mb-1">Live Jackpot</div>
                  <div className="text-xl font-serif text-foreground font-bold">₹32,500</div>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Right: Flow Content */}
          <div className="w-full lg:w-[50%]">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-[11px] tracking-[0.3em] uppercase font-bold text-primary">Architecture of Play</h2>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[8px] font-bold uppercase tracking-widest">System live</span>
              </div>

              <h3 className="text-[2.75rem] md:text-[4rem] font-serif text-foreground leading-[1] mb-5 tracking-tight">
                Your game dictates <br />
                <span className="italic font-light text-primary/80">your odds.</span>
              </h3>

              <p className="text-base text-text-muted/80 font-light leading-relaxed mb-6 max-w-md">
                Every real Stableford round becomes your lottery ticket. Play better, match more numbers, unlock life-changing prizes.
              </p>

              <div className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-12 flex items-center gap-2">
                <Target className="w-3 h-3 text-primary-glow" />
                Your last 5 rounds determine your active draw numbers.
              </div>
            </motion.div>

            {/* Vertical Flow Steps */}
            <div className="relative pl-6 md:pl-10 border-l border-primary/10 space-y-6">
              {steps.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  onMouseEnter={() => setHoveredStep(i)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className={`relative rounded-[2rem] p-6 md:p-8 transition-all duration-300 group cursor-default ${item.isPrimary
                    ? "bg-primary text-white shadow-xl shadow-primary/25 scale-[1.02] -ml-2 z-10 border border-primary-light"
                    : "bg-surface text-foreground shadow-sm hover:shadow-md hover:-translate-y-1 border border-border/50"
                    }`}
                >
                  {/* Step Connector Ball */}
                  <div className={`absolute -left-[31px] md:-left-[47px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-4 border-surface-alt transition-colors duration-300 ${item.isPrimary ? "bg-primary-glow" : "bg-primary/20 group-hover:bg-primary-glow"}`} />

                  <div className="flex items-start gap-4 md:gap-6">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${item.isPrimary ? 'bg-white/10 text-primary-glow' : 'bg-primary/5 text-primary'}`}>
                      {item.icon}
                    </div>
                    <div>
                      <div className={`text-[10px] font-bold tracking-widest mb-1 ${item.isPrimary ? 'text-white/60' : 'text-text-muted/60'}`}>
                        0{i + 1} &mdash; STEP
                      </div>
                      <h4 className={`text-xl font-serif mb-2 font-semibold ${item.isPrimary ? 'text-white' : 'text-foreground'}`}>
                        {item.title}
                      </h4>
                      <p className={`font-light text-sm leading-relaxed ${item.isPrimary ? 'text-white/80' : 'text-text-muted/80'}`}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   Count-up hook for animated numbers
   ══════════════════════════════════════════════ */
function useCountUp(end: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.3 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, end, duration]);

  return { count, ref };
}

/* ══════════════════════════════════════════════
   Impact Dashboard — Signature Block
   ══════════════════════════════════════════════ */
function ImpactDashboardSection() {
  const donated = useCountUp(1200, 2200);
  const charities = useCountUp(3, 1500);

  const stats = [
    { value: `₹${donated.count.toLocaleString()}`, label: "Total Donated", accent: "text-primary-glow", ref: donated.ref, isPrimary: false },
    { value: charities.count.toString(), label: "Charities Backed", accent: "text-white", ref: charities.ref, isPrimary: true },
    { value: "Top 12%", label: "Patron Rank", accent: "text-accent", ref: null, isPrimary: false },
  ];

  return (
    <section className="relative z-10 overflow-hidden">
      <div className="bg-primary-dark relative py-24 md:py-32 px-6">
        {/* Deep Radial Glows + Vignette */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/20 blur-[140px]" />
          <div className="absolute bottom-[-15%] left-[-5%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary-glow/5 blur-[200px]" />
          {/* Vignette edges */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.4)_100%)]" />
        </div>

        <div className="max-w-[1000px] mx-auto relative z-10">
          {/* Header + Badge */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-14"
          >
            <div className="inline-flex items-center gap-2 mb-6 bg-white/5 border border-white/10 rounded-full px-4 py-1.5">
              <BarChart3 className="w-4 h-4 text-primary-glow" />
              <span className="text-[9px] tracking-[0.3em] uppercase font-bold text-primary-glow">Your Impact Dashboard</span>
              <span className="relative flex h-2 w-2 ml-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-glow opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-glow"></span>
              </span>
            </div>

            <h3 className="text-[2.5rem] md:text-[3.5rem] font-serif text-white leading-[1] tracking-tight mb-4">
              Your impact.<br />
              <span className="italic font-light text-primary-glow/90">Measured in real time.</span>
            </h3>

            <p className="text-white/50 font-light text-base max-w-lg mx-auto leading-relaxed">
              Every patron gets a live, personal view of their contribution to the world — updated as you play.
            </p>
          </motion.div>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-6 mb-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                ref={stat.ref}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className={`relative group rounded-2xl text-center border transition-all duration-300 cursor-default ${stat.isPrimary
                  ? "bg-white/15 backdrop-blur-xl p-8 md:p-10 border-white/20 shadow-2xl shadow-primary-glow/10 scale-[1.04] z-10"
                  : "bg-white/8 backdrop-blur-lg p-6 md:p-8 border-white/10 shadow-lg hover:shadow-xl hover:-translate-y-1 hover:bg-white/12"
                  }`}
              >
                {/* Inner glass reflection */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
                {/* Hover glow ring */}
                <div className="absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl bg-gradient-to-br from-primary-glow/20 via-transparent to-accent/10 pointer-events-none" />

                <div className={`text-3xl md:text-4xl font-serif font-bold ${stat.accent} relative z-10 ${stat.isPrimary ? "md:text-5xl" : ""}`}>
                  {stat.value}
                </div>
                <div className="text-[9px] tracking-[0.25em] uppercase text-white/50 mt-2 font-semibold relative z-10">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Live Activity Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-6 mb-14 text-white/40"
          >
            <div className="flex items-center gap-2 text-[10px] tracking-widest uppercase font-medium">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-glow opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary-glow"></span>
              </span>
              +₹45 added in last 2 min
            </div>
            <span className="text-white/20">·</span>
            <div className="text-[10px] tracking-widest uppercase font-medium">
              Last updated just now
            </div>
          </motion.div>

          {/* Dual CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="/auth"
              className="inline-flex items-center gap-2 bg-white text-primary-dark px-10 py-4 rounded-full text-xs tracking-[0.2em] uppercase font-bold btn-glow hover:bg-white/95 transition-all duration-300 group"
              style={{ animation: 'pulse-soft 3s ease-in-out infinite' }}
            >
              <Zap className="w-4 h-4 text-primary group-hover:animate-pulse" />
              Join the Club
            </a>
            <a
              href="#"
              className="inline-flex items-center gap-2 bg-white/5 border border-white/15 text-white/80 px-10 py-4 rounded-full text-xs tracking-[0.2em] uppercase font-bold hover:bg-white/10 transition-all duration-300"
            >
              View Sample Dashboard
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   Foundation Portfolios — Premium Allocation (Dynamic from DB)
   ══════════════════════════════════════════════ */
function FoundationPortfoliosSection() {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const [foundations, setFoundations] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const allCharities = await getAllCharities();
        const featured = allCharities.filter((c: any) => c.featured);
        
        if (featured && featured.length > 0) {
          setFoundations(featured.slice(0, 4));
        } else {
          setFoundations(allCharities.slice(0, 4));
        }
      } catch {
        // Graceful fallback
      }
      setLoaded(true);
    }
    fetchFeatured();
  }, []);

  const categoryIcons: Record<string, React.ReactNode> = {
    "Education": <Navigation className="w-5 h-5" />,
    "Environment": <Shield className="w-5 h-5" />,
    "Community": <Users className="w-5 h-5" />,
    "Sports": <Trophy className="w-5 h-5" />,
    "Health": <Heart className="w-5 h-5" />,
  };

  return (
    <section id="foundations" className="pt-36 pb-32 bg-background text-foreground z-10 relative">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="mb-20 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3 mb-5"
          >
            <h2 className="text-[11px] tracking-[0.3em] uppercase font-bold text-primary">The Portfolios</h2>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[8px] font-bold uppercase tracking-widest">{foundations.length || '—'} Featured</span>
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-[2.75rem] md:text-[3.5rem] font-serif text-foreground leading-[1.05] tracking-tight mb-6"
          >
            Back the Foundations<br />
            <span className="italic font-light text-primary/70">Driving Global Change.</span>
          </motion.h3>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-text-muted/80 text-base font-light leading-relaxed max-w-xl"
          >
            Just as patrons support independent creators, you back these foundations. 10% of your subscription routes directly to your chosen portfolio.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-10">
          {foundations.map((f: any, i: number) => {
            const progress = f.goal_amount > 0 ? Math.min(100, Math.round((f.raised_amount / f.goal_amount) * 100)) : 0;
            const icon = categoryIcons[f.category] || <Globe className="w-5 h-5" />;

            return (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="group relative bg-surface rounded-[1.75rem] border border-border/60 overflow-hidden transition-all duration-500 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-2 hover:border-primary/20"
              >
                <div className="relative h-28 overflow-hidden">
                  {f.image_url ? (
                    <>
                      <img src={f.image_url} alt={f.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/90 to-primary/70" />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary-dark to-primary" />
                  )}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_70%)]" />
                  <div className="absolute top-5 left-7 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110">
                      {icon}
                    </div>
                    <div>
                      <span className="text-[8px] tracking-[0.3em] uppercase font-bold text-white/50">{f.category}</span>
                      <h4 className="text-lg font-serif text-white font-semibold leading-tight">{f.name}</h4>
                    </div>
                  </div>
                  <div className="absolute top-5 right-7 flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[...Array(Math.min(4, f.active_patrons || 1))].map((_: any, j: number) => (
                        <div key={j} className={`w-7 h-7 rounded-full ${['bg-primary', 'bg-primary-light', 'bg-accent', 'bg-primary-dark'][j % 4]} border-2 border-primary-dark/40 flex items-center justify-center text-[7px] text-white font-bold`}>
                          {String.fromCharCode(65 + j)}{String.fromCharCode(75 + j)}
                        </div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-primary-glow">+{f.active_patrons || 0}</span>
                  </div>
                </div>

                <div className="p-7 md:p-8">
                  <p className="text-text-muted/80 font-light text-sm leading-relaxed mb-7">{f.description}</p>

                  <div className="bg-surface-alt/80 p-5 rounded-2xl border border-border/40 mb-6">
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <div className="text-[8px] uppercase tracking-[0.25em] text-primary font-bold">Progress</div>
                        <div className="text-sm text-foreground font-medium mt-0.5">₹{f.raised_amount} / ₹{f.goal_amount}</div>
                      </div>
                      <div className="text-lg font-serif font-bold text-primary">{progress}%</div>
                    </div>
                    <div className="w-full h-1.5 bg-border/20 rounded-full overflow-hidden relative">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${progress}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.8, delay: 0.2 + i * 0.2, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-primary to-primary-glow rounded-full relative"
                      >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary-glow shadow-[0_0_8px_rgba(0,230,118,0.5)]" />
                      </motion.div>
                    </div>
                    <div className="flex justify-between mt-2.5">
                      <span className="text-[10px] text-text-muted/70 font-medium">₹{f.raised_amount} raised</span>
                      <span className="text-[10px] text-text-muted/70 font-medium">₹{f.goal_amount} goal</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-text-muted/60 mb-6 flex items-center gap-2">
                    <Heart className="w-3 h-3 text-primary/30" />
                    Route min 10% of your subscription to this portfolio
                  </div>

                  <a
                    href="/charities"
                    className="w-full py-4 bg-primary-dark text-white rounded-full text-[10px] tracking-[0.2em] uppercase font-bold hover:bg-primary transition-all duration-300 flex items-center justify-center gap-2 group/btn"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 opacity-60 group-hover/btn:opacity-100 transition-opacity" />
                    Select Portfolio
                  </a>
                </div>

                <div className="absolute -inset-px opacity-0 group-hover:opacity-100 rounded-[1.75rem] bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none transition-opacity duration-500" />
              </motion.div>
            );
          })}
        </div>

        {!loaded && (
          <div className="text-center py-16 text-text-muted/40 text-sm animate-pulse">Loading featured foundations...</div>
        )}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════ */

export default function LandingPage() {
  const architectureRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: archProgress } = useScroll({
    target: architectureRef,
    offset: ["start end", "end start"],
  });
  const archImageY = useTransform(archProgress, [0, 1], [60, -60]);

  const [isYearly, setIsYearly] = useState(false);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  async function handleSubscribe(tier: 'initiate' | 'patron' | 'founder') {
    setLoadingTier(tier);
    try {
      await createCheckoutSession(tier, isYearly ? 'yearly' : 'monthly');
    } catch (err: any) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) return;
      alert(err.message || "An error occurred. Please sign in first.");
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary-glow/30 selection:text-primary font-sans overflow-hidden">

      {/* ═══════════════ FLOATING NAV ═══════════════ */}
      <FloatingNav />

      {/* ═══════════════ HERO ═══════════════ */}
      <HeroSection />



      {/* ═══════════════ HOW IT WORKS — ARCHITECTURE OF PLAY ═══════════════ */}
      <HowItWorksSection archImageY={archImageY} architectureRef={architectureRef} />

      {/* ═══════════════ YOUR IMPACT DASHBOARD PREVIEW ═══════════════ */}
      <ImpactDashboardSection />

      {/* ═══════════════ FOUNDATION PORTFOLIOS ═══════════════ */}
      <FoundationPortfoliosSection />

      {/* ═══════════════ MEMBERSHIP ECHELONS ═══════════════ */}
      <section id="membership" className="py-32 bg-surface-alt px-6 relative z-10">

        <div className="max-w-[1400px] mx-auto">
          <div className="mb-20 md:flex justify-between items-end">
            <div className="max-w-xl">
              <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-[11px] tracking-[0.3em] uppercase font-bold text-primary mb-4">Membership Echelons</motion.h2>
              <motion.h3 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-4xl md:text-5xl font-serif text-foreground leading-[1.08]">Choose Your Legacy</motion.h3>
            </div>

            <div className="mt-8 md:mt-0 flex flex-col items-end gap-6">
              <div className="text-right hidden md:block">
                <p className="text-text-muted text-sm">Shared Jackpot Pool:</p>
                <p className="text-3xl font-serif text-primary font-bold">₹32,500</p>
              </div>

              {/* Billing Toggle */}
              <div className="flex items-center gap-3 bg-background/80 backdrop-blur border border-border/50 p-1.5 rounded-full">
                <button
                  onClick={() => setIsYearly(false)}
                  className={`px-6 py-2 rounded-full text-[10px] tracking-[0.2em] uppercase font-bold transition-all ${!isYearly ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-foreground'}`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setIsYearly(true)}
                  className={`px-6 py-2 rounded-full text-[10px] tracking-[0.2em] uppercase font-bold transition-all ${isYearly ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-foreground'}`}
                >
                  Yearly <span className="text-accent ml-1">Save 15%</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* THE INITIATE */}
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="bg-surface border border-border rounded-2xl p-9 relative hover-lift flex flex-col"
            >
              <h4 className="text-2xl font-serif text-foreground mb-1">The Initiate</h4>
              <p className="text-text-muted text-xs mb-8">Access the foundation.</p>
              <div className="text-4xl font-serif text-foreground mb-2">
                ₹{isYearly ? '1499' : '149'}
                <span className="text-sm font-sans text-text-muted font-light"> / {isYearly ? 'yr' : 'mo'}</span>
              </div>
              {isYearly && <div className="text-[10px] text-accent uppercase tracking-widest font-bold mb-8">2 Months Free</div>}
              {!isYearly && <div className="mb-10"></div>}

              <ul className="space-y-4 text-sm text-text-muted font-light mb-10 flex-1">
                <li className="flex gap-3 items-center"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Stableford 5-score logging</li>
                <li className="flex gap-3 items-center"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> {isYearly ? '₹150' : '₹15'} directed to charity</li>
                <li className="flex gap-3 items-center"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> Monthly 3 &amp; 4-Match draws</li>
                <li className="flex gap-3 items-center pt-4 border-t border-border"><Lock className="w-4 h-4 text-border shrink-0" /><span className="blur-lock">5-Match Jackpot Access</span></li>
                <li className="flex gap-3 items-center"><Lock className="w-4 h-4 text-border shrink-0" /><span className="blur-lock">VIP Golf Events</span></li>
              </ul>
              <button onClick={() => handleSubscribe('initiate')} disabled={loadingTier === 'initiate'} className="w-full py-4 border-2 border-border rounded-full text-xs tracking-widest uppercase font-bold text-foreground hover:border-primary hover:text-primary transition-all duration-300 disabled:opacity-50">
                {loadingTier === 'initiate' ? 'Processing...' : 'Select Tier'}
              </button>
            </motion.div>

            {/* THE PATRON */}
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
              className="bg-primary text-white rounded-2xl p-9 relative shadow-2xl shadow-primary/25 transform md:-translate-y-5 flex flex-col"
            >
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary-glow text-primary-dark text-[10px] font-extrabold tracking-widest uppercase py-1.5 px-5 rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                <Star className="w-3 h-3" fill="currentColor" /> Most Popular
              </div>
              <h4 className="text-2xl font-serif mb-1 mt-2">The Patron</h4>
              <p className="text-white/60 text-xs mb-8">Full access to the Vault.</p>
              <div className="text-4xl font-serif mb-2">
                ₹{isYearly ? '4499' : '449'}
                <span className="text-sm font-sans text-white/50 font-light"> / {isYearly ? 'yr' : 'mo'}</span>
              </div>
              {isYearly && <div className="text-[10px] text-primary-dark uppercase tracking-widest font-bold mb-8">2 Months Free</div>}
              {!isYearly && <div className="mb-10"></div>}

              <ul className="space-y-4 text-sm text-white/80 font-light mb-10 flex-1">
                <li className="flex gap-3 items-center"><CheckCircle2 className="w-4 h-4 text-primary-glow shrink-0" /> Stableford 5-score logging</li>
                <li className="flex gap-3 items-center"><CheckCircle2 className="w-4 h-4 text-primary-glow shrink-0" /> {isYearly ? '₹450' : '₹45'} directed to charity</li>
                <li className="flex gap-3 items-center"><CheckCircle2 className="w-4 h-4 text-primary-glow shrink-0" /> Monthly 3 &amp; 4-Match draws</li>
                <li className="flex gap-3 items-center pt-4 border-t border-white/15"><Unlock className="w-4 h-4 text-primary-glow shrink-0" /> 5-Match Jackpot Access</li>
                <li className="flex gap-3 items-center"><Unlock className="w-4 h-4 text-primary-glow shrink-0" /> Private Leaderboard</li>
              </ul>
              <button onClick={() => handleSubscribe('patron')} disabled={loadingTier === 'patron'} className="w-full py-4 bg-white text-primary rounded-full text-xs tracking-widest uppercase font-extrabold hover:bg-white/90 btn-glow transition-all duration-300 shadow-lg disabled:opacity-50">
                {loadingTier === 'patron' ? 'Processing...' : 'Select Tier'}
              </button>
            </motion.div>

            {/* THE FOUNDERS */}
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
              className="bg-surface border border-border rounded-2xl p-9 relative hover-lift flex flex-col"
            >
              <h4 className="text-2xl font-serif text-foreground mb-1">The Founders</h4>
              <p className="text-accent text-xs mb-8 font-semibold">For those shaping the society.</p>
              <div className="text-4xl font-serif text-foreground mb-2">
                ₹{isYearly ? '11999' : '1199'}
                <span className="text-sm font-sans text-text-muted font-light"> / {isYearly ? 'yr' : 'mo'}</span>
              </div>
              {isYearly && <div className="text-[10px] text-accent uppercase tracking-widest font-bold mb-8">2 Months Free</div>}
              {!isYearly && <div className="mb-10"></div>}

              <ul className="space-y-4 text-sm text-text-muted font-light mb-10 flex-1">
                <li className="flex gap-3 items-center"><Star className="w-4 h-4 text-accent shrink-0" /> All Patron Benefits</li>
                <li className="flex gap-3 items-center"><Star className="w-4 h-4 text-accent shrink-0" /> {isYearly ? '₹2000' : '₹200'} directed to charity</li>
                <li className="flex gap-3 items-center"><Star className="w-4 h-4 text-accent shrink-0" /> Winnings multiplier (x1.5)</li>
                <li className="flex gap-3 items-center pt-4 border-t border-border"><Unlock className="w-4 h-4 text-accent shrink-0" /> VIP Event Invitations</li>
                <li className="flex gap-3 items-center"><Unlock className="w-4 h-4 text-accent shrink-0" /> Metal Centurion Card</li>
              </ul>
              <button onClick={() => handleSubscribe('founder')} disabled={loadingTier === 'founder'} className="w-full py-4 border-2 border-accent/30 rounded-full text-xs tracking-widest uppercase font-bold text-accent hover:bg-accent hover:text-white hover:border-accent transition-all duration-300 disabled:opacity-50">
                {loadingTier === 'founder' ? 'Processing...' : 'Select Tier'}
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="bg-hero-dark py-16 px-6 z-10 relative text-white/50">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="font-serif text-xl tracking-wider text-white/80 mb-1">Golf<span className="font-light italic">Solidario</span></div>
            <div className="text-[9px] tracking-[0.2em] uppercase text-white/30">Golf · Impact · Legacy</div>
          </div>
          <div className="flex gap-8 text-[10px] tracking-widest uppercase font-medium">
            <a href="/" className="hover:text-white transition-colors">Terms</a>
            <a href="/" className="hover:text-white transition-colors">Privacy</a>
            <a href="/" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
