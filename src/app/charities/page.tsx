"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Search,
  CheckCircle2,
  Filter,
  Heart,
  ChevronRight,
  Globe,
  Trophy,
  Navigation,
  Menu,
  X,
  Home,
  LayoutDashboard,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";
import { updateUserCharity, getAllCharities } from "@/app/actions/charities";
import { useToast } from "@/app/components/Toast";

/* eslint-disable @typescript-eslint/no-explicit-any */

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { y: 24, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
};

function GolfSolidarioLogo() {
  const word = "SOLIDARIO";
  return (
    <a href="/" className="logo-group relative cursor-pointer group flex items-center justify-center pt-1 w-32">
      <div className="relative flex flex-col">
        <span className="font-serif text-[1.45rem] tracking-[0.05em] font-bold leading-[0.85] text-foreground">
          GOLF
        </span>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          className="flex text-[8px] tracking-[0.25em] font-semibold mt-1 ml-0.5 text-primary/90"
        >
          {word.split("").map((char, index) => (
            <motion.span
              key={index}
              variants={{
                hidden: { opacity: 0, y: 4 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.div>
        <svg
          className="absolute -top-3 left-0 w-[120%] h-6 pointer-events-none overflow-visible"
          viewBox="0 0 160 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path
            className="logo-swoosh"
            d="M 0 22 C 20 22 40 2 80 2 C 110 2 135 10 155 5 C 140 8 110 -2 80 -2 C 40 -2 15 18 0 22 Z"
            fill="var(--primary)"
          />
        </svg>
      </div>
    </a>
  );
}

const categoryIcons: Record<string, React.ReactNode> = {
  Education: <Navigation className="w-5 h-5" />,
  Environment: <Globe className="w-5 h-5" />,
  Community: <Users className="w-5 h-5" />,
  Sports: <Trophy className="w-5 h-5" />,
  Health: <Heart className="w-5 h-5" />,
};

export default function CharitiesDirectory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [charities, setCharities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [selectedCharityId, setSelectedCharityId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const data = await getAllCharities();
      if (data) setCharities(data);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        const { data: profile } = await supabase
          .from("users")
          .select("selected_charity")
          .eq("id", session.user.id)
          .single();
        if (profile?.selected_charity) {
          setSelectedCharityId(profile.selected_charity);
        }
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const handleSelectCharity = async (id: string) => {
    if (!user) {
      toast("info", "Authentication Required", "Please sign in to select a foundation.");
      return;
    }
    setUpdatingId(id);
    const result = await updateUserCharity(id);
    if (result.success) {
      setSelectedCharityId(id);
      toast("success", "Portfolio Updated", "Your monthly allocation is now routed here.");
    } else {
      toast("error", "Error", result.error || "Could not update your selection.");
    }
    setUpdatingId(null);
  };

  const categories = ["All", ...Array.from(new Set(charities.map((c) => c.category)))];

  const filtered = charities.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || c.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const featured = filtered.filter((c) => c.featured);
  const regular = filtered.filter((c) => !c.featured);
  const sortedCharities = [...featured, ...regular];

  return (
    <div className="min-h-screen bg-[#F0F2ED] text-foreground selection:bg-primary/10 selection:text-primary pb-28 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-8%] left-[-4%] w-[720px] h-[720px] rounded-full bg-primary/[0.06] blur-[100px]" />
        <div className="absolute bottom-[10%] right-[-6%] w-[560px] h-[560px] rounded-full bg-primary-glow/[0.04] blur-[90px]" />
      </div>

      <div className="fixed top-6 left-0 right-0 z-[100] px-6">
        <div className="max-w-5xl mx-auto">
          <motion.nav
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`rounded-[2.5rem] px-6 md:px-8 py-3 flex items-center justify-between transition-all duration-500 shadow-2xl shadow-black/[0.04] ${
              scrolled ? "glass-nav-scrolled" : "glass-nav"
            }`}
          >
            <GolfSolidarioLogo />
            <div className="hidden md:flex items-center gap-10">
              <a
                href="/"
                className="text-[10px] uppercase tracking-[0.2em] font-black text-primary/40 hover:text-primary transition-colors flex items-center gap-2 group"
              >
                <Home className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                Home
              </a>
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary">
                Foundations
              </span>
              <a
                href="/dashboard"
                className="text-[10px] uppercase tracking-[0.2em] font-black text-primary/40 hover:text-primary transition-colors flex items-center gap-2 group"
              >
                <LayoutDashboard className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                Dashboard
              </a>
            </div>
            <button
              type="button"
              className="md:hidden p-2 text-primary rounded-xl hover:bg-primary/5"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </motion.nav>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="md:hidden mt-4 bg-white/90 backdrop-blur-xl border border-border/40 rounded-[2rem] p-6 shadow-2xl space-y-4"
              >
                <a
                  href="/"
                  className="block text-sm uppercase tracking-[0.15em] font-bold text-primary/70 border-b border-border/10 pb-3"
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </a>
                <a
                  href="/dashboard"
                  className="block text-sm uppercase tracking-[0.15em] font-bold text-primary/70 border-b border-border/10 pb-3"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-6 pt-32 md:pt-36 relative z-10">
        <header className="mb-12 md:mb-16 text-center max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full bg-white/70 border border-primary/15 shadow-sm">
              <Globe className="w-3.5 h-3.5 text-primary" />
              <span className="text-[9px] tracking-[0.28em] uppercase font-bold text-primary/90">
                Foundation portfolios
              </span>
            </div>
            <h1 className="text-[2.35rem] sm:text-4xl md:text-[2.85rem] font-serif text-foreground leading-[1.08] tracking-tight mb-4">
              Choose where your{" "}
              <span className="italic font-light text-primary/85">support lands.</span>
            </h1>
            <p className="text-text-muted/90 text-[15px] md:text-base font-light leading-relaxed">
              Route your subscription allocation to the foundation that fits your values. Every
              choice stays visible in your dashboard.
            </p>
          </motion.div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.45 }}
          className="max-w-3xl mx-auto mb-12 md:mb-14"
        >
          <div className="flex flex-col sm:flex-row items-stretch gap-0 p-1.5 rounded-full bg-white/80 border border-border/50 shadow-lg shadow-black/[0.03] backdrop-blur-md">
            <div className="flex-1 relative flex items-center min-h-[52px] pl-5 pr-4">
              <Search className="w-4 h-4 text-primary/45 shrink-0 mr-3" />
              <input
                type="text"
                placeholder="Search by name or category…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-none focus:ring-0 text-sm text-foreground placeholder:text-text-muted/45 focus:outline-none"
              />
            </div>
            <div className="hidden sm:block w-px self-stretch my-2 bg-border/40" />
            <div className="relative flex items-center min-h-[52px] px-4 sm:min-w-[200px] sm:pr-6">
              <Filter className="w-4 h-4 text-primary/45 shrink-0 mr-2 sm:absolute sm:left-5 sm:top-1/2 sm:-translate-y-1/2 sm:mr-0 pointer-events-none" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full sm:pl-9 bg-transparent border-none focus:ring-0 text-sm text-foreground font-medium appearance-none focus:outline-none cursor-pointer pr-8"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-surface text-foreground">
                    {cat === "All" ? "All categories" : cat}
                  </option>
                ))}
              </select>
              <ChevronRight className="w-4 h-4 text-text-muted/40 absolute right-4 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none sm:right-5" />
            </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-[1.75rem] border border-border/40 bg-surface/60 overflow-hidden animate-pulse"
              >
                <div className="h-32 bg-primary/10" />
                <div className="p-8 space-y-4">
                  <div className="h-4 bg-border/40 rounded w-1/3" />
                  <div className="h-7 bg-border/30 rounded w-4/5" />
                  <div className="h-12 bg-border/25 rounded-lg" />
                  <div className="h-24 bg-border/20 rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 gap-6 lg:gap-8"
          >
            {sortedCharities.map((c, i) => {
              const isSelected = selectedCharityId === c.id;
              const isUpdating = updatingId === c.id;
              const progress =
                c.goal_amount > 0
                  ? Math.min(100, Math.round((c.raised_amount / c.goal_amount) * 100))
                  : 0;
              const icon = categoryIcons[c.category] || <Globe className="w-5 h-5" />;

              return (
                <motion.div
                  variants={itemVariants}
                  key={c.id}
                  className={`group relative bg-surface rounded-[1.75rem] border overflow-hidden transition-all duration-500 flex flex-col shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/20 shadow-lg shadow-primary/10"
                      : "border-border/55 hover:border-primary/25"
                  }`}
                >
                  <div className="relative h-32 overflow-hidden shrink-0">
                    {c.image_url ? (
                      <>
                        <img
                          src={c.image_url}
                          alt={c.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/92 to-primary/75" />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-dark via-primary to-primary-light">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.12),transparent_65%)]" />
                        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/25 to-transparent" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.08),transparent_70%)]" />
                    {c.featured && (
                      <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-primary-glow/95 text-primary-dark text-[8px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full font-extrabold shadow-md">
                        <Heart className="w-3 h-3" fill="currentColor" />
                        Featured
                      </div>
                    )}
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-white/18 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform duration-300">
                          {icon}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[8px] tracking-[0.28em] uppercase font-bold text-white/65 mb-0.5">
                            {c.category}
                          </p>
                          <a
                            href={`/charities/${c.id}`}
                            className="font-serif text-lg md:text-xl text-white font-semibold leading-tight truncate block hover:text-primary-glow/95 transition-colors"
                          >
                            {c.name}
                          </a>
                        </div>
                      </div>
                      <div className="hidden sm:flex -space-x-2 shrink-0">
                        {[...Array(Math.min(3, c.active_patrons || 1))].map((_, j) => (
                          <div
                            key={j}
                            className={`w-8 h-8 rounded-full border-2 border-primary-dark/50 flex items-center justify-center text-[9px] font-bold text-white ${
                              ["bg-primary", "bg-primary-light", "bg-accent"][j % 3]
                            }`}
                          >
                            {String.fromCharCode(65 + j)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-7 md:p-8 flex flex-col flex-1">
                    <p className="text-text-muted/85 font-light text-sm leading-relaxed mb-6 line-clamp-3">
                      {c.description}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="rounded-2xl bg-surface-alt/90 border border-border/35 px-4 py-3">
                        <div className="text-[8px] uppercase tracking-[0.22em] text-primary font-bold mb-1 flex items-center gap-1.5">
                          <Users className="w-3 h-3 opacity-70" />
                          Patrons
                        </div>
                        <div className="text-xl font-serif font-bold text-foreground tabular-nums">
                          {c.active_patrons ?? 0}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-surface-alt/90 border border-border/35 px-4 py-3">
                        <div className="text-[8px] uppercase tracking-[0.22em] text-primary font-bold mb-1 flex items-center gap-1.5">
                          <Trophy className="w-3 h-3 opacity-70" />
                          Raised
                        </div>
                        <div className="text-xl font-serif font-bold text-primary tabular-nums">
                          ₹{Number(c.raised_amount ?? 0).toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="bg-surface-alt/80 p-5 rounded-2xl border border-border/40 mb-6">
                      <div className="flex justify-between items-center mb-3 gap-3">
                        <div>
                          <div className="text-[8px] uppercase tracking-[0.25em] text-primary font-bold">
                            Progress
                          </div>
                          <div className="text-sm text-foreground font-medium mt-0.5 tabular-nums">
                            ₹{Number(c.raised_amount ?? 0).toLocaleString("en-IN")} / ₹
                            {Number(c.goal_amount ?? 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                        <div className="text-xl font-serif font-bold text-primary shrink-0">{progress}%</div>
                      </div>
                      <div className="w-full h-1.5 bg-border/25 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${progress}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.1, delay: 0.08 + i * 0.06, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-primary to-primary-glow rounded-full relative"
                        >
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-primary-glow shadow-[0_0_8px_rgba(0,230,118,0.45)]" />
                        </motion.div>
                      </div>
                    </div>

                    <div className="text-[11px] text-text-muted/65 mb-6 flex items-start gap-2">
                      <Heart className="w-3.5 h-3.5 text-primary/35 shrink-0 mt-0.5" />
                      <span>10% of your membership can flow to this portfolio when selected.</span>
                    </div>

                    {isSelected ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-3.5 rounded-full text-[10px] tracking-[0.2em] font-bold uppercase flex items-center justify-center gap-2 bg-primary/12 text-primary border border-primary/30"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Allocating here
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectCharity(c.id)}
                        disabled={isUpdating}
                        className="w-full py-3.5 bg-primary-dark text-white rounded-full text-[10px] tracking-[0.2em] font-bold uppercase hover:bg-primary transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-primary/15 disabled:opacity-55 group/btn"
                      >
                        {isUpdating ? (
                          <span className="animate-pulse">Updating…</span>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 opacity-80 group-hover/btn:opacity-100" />
                            Select this foundation
                            <ChevronRight className="w-3.5 h-3.5 opacity-70 group-hover/btn:translate-x-0.5 transition-transform" />
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="absolute -inset-px opacity-0 group-hover:opacity-100 rounded-[1.75rem] bg-gradient-to-br from-primary/5 via-transparent to-primary-glow/10 pointer-events-none transition-opacity duration-500" />
                </motion.div>
              );
            })}

            {filtered.length === 0 && (
              <motion.div
                variants={itemVariants}
                className="col-span-full flex flex-col items-center justify-center py-24 px-6 text-center rounded-[1.75rem] border border-dashed border-border/55 bg-white/40 backdrop-blur-sm"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/8 flex items-center justify-center mb-5">
                  <Globe className="w-7 h-7 text-primary/35" />
                </div>
                <h3 className="text-xl font-serif text-foreground mb-2">No foundations match</h3>
                <p className="text-text-muted text-sm max-w-md font-light leading-relaxed">
                  Try a different search or reset the category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter("All");
                  }}
                  className="mt-6 px-6 py-2.5 rounded-full text-[10px] tracking-[0.2em] uppercase font-bold bg-primary text-white hover:bg-primary-dark transition-colors"
                >
                  Clear filters
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
