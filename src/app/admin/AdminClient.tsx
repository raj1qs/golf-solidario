"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Trophy, Heart, ShieldCheck, LineChart, Zap, AlertTriangle,
  CheckCircle2, XCircle, ArrowLeft, BarChart3, Clock, Plus, Trash2,
  Edit3, DollarSign, Calendar, TrendingUp, PieChart, Shield, LayoutGrid,
  FileSearch, CreditCard, Activity, Search, LogOut, ArrowUpRight
} from "lucide-react";
import {
  executeDrawSimulation, updateUserTier, banUser, adminDeleteUser,
  adminGetUserScores, adminUpdateScore, adminDeleteScore,
  markPayoutCompleted, adminCreateCharity, adminUpdateCharity, adminDeleteCharity
} from "@/app/actions/admin";
import { publishDrawResults } from "@/app/actions/draws";
import { processAdminVerification } from "@/app/actions/verifications";
import { useToast } from "@/app/components/Toast";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface AdminProps {
  initialAnalytics: Record<string, any> | null;
  initialVerifications: Record<string, any>[];
  initialUsers: Record<string, any>[];
  initialWinners: Record<string, any>[];
  initialCharities: Record<string, any>[];
  initialDrawHistory: Record<string, any>[];
}

export default function AdminClient({
  initialAnalytics, initialVerifications, initialUsers,
  initialWinners, initialCharities, initialDrawHistory
}: AdminProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [simulation, setSimulation] = useState<Record<string, number | Record<string, number>> | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);
  const { toast } = useToast();

  // User score editing state
  const [editingUser, setEditingUser] = useState<Record<string, string | number | null> | null>(null);
  const [userScores, setUserScores] = useState<Record<string, string | number>[]>([]);
  const [loadingScores, setLoadingScores] = useState(false);

  // Charity form state
  const [showCharityForm, setShowCharityForm] = useState(false);
  const [editingCharity, setEditingCharity] = useState<Record<string, string | number | null> | null>(null);

  async function handleSimulation() {
    setIsSimulating(true);
    const result = await executeDrawSimulation("Standard RNG");
    setSimulation(result);
    setIsSimulating(false);
    toast("success", "Quantum Matrix Recalibrated", "Simulation results are now projected in the engine console.");
  }

  async function handlePublish() {
    setIsPublishing(true);
    setShowPublishConfirm(false);
    const res = await publishDrawResults();
    if (res?.error) toast("error", "Engine Failure", res.error);
    else toast("success", "Sequence Completed", "Draw results have been published to the public ledger.");
    setIsPublishing(false);
  }

  async function handleVerification(winId: string, decision: 'approved' | 'rejected') {
    const res = await processAdminVerification(winId, decision);
    if (res?.error) toast("error", "Audit Error", res.error);
    else toast("success", `Registry Updated`, `Verification decision for round ${winId.slice(0, 4)} has been logged.`);
  }

  async function handleViewScores(user: Record<string, string | number | null>) {
    setEditingUser(user);
    setLoadingScores(true);
    const res = await adminGetUserScores(user.id as string);
    if (res.scores) setUserScores(res.scores);
    setLoadingScores(false);
  }

  async function handleCharitySubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    let res;
    if (editingCharity) {
      res = await adminUpdateCharity(editingCharity.id as string, formData);
    } else {
      res = await adminCreateCharity(formData);
    }
    if (res?.error) toast("error", "Directory Error", res.error);
    else {
      toast("success", editingCharity ? "Profile Synced" : "Entity Integrated", "Charity directory has been updated.");
      setShowCharityForm(false);
      setEditingCharity(null);
    }
  }

  const pendingCount = initialVerifications?.filter((v) => v.status === 'pending_review').length || 0;
  const analytics = initialAnalytics as Record<string, number | string | number[] | null> | null;

  const tabs = [
    { id: "overview", label: "Intelligence", icon: <LayoutGrid className="w-4 h-4" /> },
    { id: "users", label: "Patron Registry", icon: <Users className="w-4 h-4" /> },
    { id: "draws", label: "Quantum Engine", icon: <Zap className="w-4 h-4" /> },
    { id: "winners", label: "Payout Ledger", icon: <CreditCard className="w-4 h-4" /> },
    { id: "verification", label: "Proof Audit", icon: <FileSearch className="w-4 h-4" />, badge: pendingCount > 0 ? pendingCount : undefined },
    { id: "charities", label: "Foundations", icon: <Heart className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9F5] text-primary flex">
      {/* ═══ MINIMAL SOCIETY RAILS ═══ */}
      <aside className="w-20 lg:w-72 bg-white border-r border-border/40 flex flex-col h-screen sticky top-0 z-[110] transition-all duration-500 overflow-hidden group">
        <div className="p-6 border-b border-border/40 flex items-center gap-4 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <Shield className="w-5 h-5" />
          </div>
          <div className="hidden lg:block opacity-0 lg:opacity-100 transition-opacity duration-500">
            <div className="text-[10px] uppercase tracking-[0.3em] font-black text-primary leading-tight">Society</div>
            <div className="font-serif text-lg font-bold text-primary italic">Control Center</div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl transition-all duration-300 group/btn ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-xl shadow-primary/10'
                  : 'text-primary/40 hover:bg-primary/5 hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-5">
                <span className={`transition-transform duration-300 ${activeTab === tab.id ? 'scale-110' : 'group-hover/btn:scale-110'}`}>{tab.icon}</span>
                <span className="hidden lg:block text-[11px] uppercase tracking-[0.2em] font-black whitespace-nowrap">{tab.label}</span>
              </div>
              {tab.badge && (
                <span className={`w-5 h-5 rounded-full text-[9px] font-black flex items-center justify-center ${activeTab === tab.id ? 'bg-white text-primary' : 'bg-red-500 text-white'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-border/40 space-y-4">
          <a href="/dashboard" className="flex items-center gap-4 text-primary/40 hover:text-primary transition-all group/exit overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-surface-alt flex items-center justify-center group-hover/exit:bg-primary/5 transition-colors shrink-0">
               <ArrowLeft className="w-3.5 h-3.5" />
            </div>
            <span className="hidden lg:block text-[10px] uppercase tracking-[0.2em] font-black whitespace-nowrap">Return To Portal</span>
          </a>

          <button 
            onClick={async () => {
              const { signOut } = await import("@/app/actions/auth");
              await signOut();
            }}
            className="w-full flex items-center gap-4 text-red-400/50 hover:text-red-500 transition-all group/logout overflow-hidden"
          >
            <div className="w-8 h-8 rounded-xl bg-red-400/5 flex items-center justify-center group-hover/logout:bg-red-400/10 transition-colors shrink-0">
               <LogOut className="w-3.5 h-3.5" />
            </div>
            <span className="hidden lg:block text-[10px] uppercase tracking-[0.2em] font-black whitespace-nowrap">Terminate System Access</span>
          </button>
        </div>
      </aside>

      {/* ═══ OPERATIONS GRID ═══ */}
      <main className="flex-1 p-8 lg:p-16 max-w-7xl mx-auto">
        
        <motion.header 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[10px] uppercase tracking-[0.2em] font-black text-primary/60 mb-4">
              <Activity className="w-3 h-3" /> Live Operations Monitoring
            </div>
            <h1 className="text-4xl lg:text-5xl font-serif text-primary">
              Control <span className="text-primary/40 italic">Hierarchy</span>.
            </h1>
            <p className="text-primary/40 text-sm mt-3 font-medium max-w-lg">
              Manage the socio-economic infrastructure of the society. Overseeing patrons, foundation routing, and the draw engine mechanics.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="p-4 bg-white rounded-[2rem] border border-border/40 shadow-sm flex items-center gap-4 min-w-[200px]">
              <div className="w-10 h-10 rounded-2xl bg-accent/5 flex items-center justify-center text-accent">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-[0.2em] font-black text-primary/30">Registry Value</div>
                <div className="text-lg font-serif font-bold text-primary">₹{analytics?.prizePool || 0}</div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* ════════ INTELLIGENCE LAYER ════════ */}
        {activeTab === "overview" && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Patrons", value: analytics?.totalUsers || 0, icon: <Users className="w-5 h-5" />, glow: "shadow-primary/5", color: "text-primary" },
                { label: "Active Nodes", value: analytics?.activePatrons || 0, icon: <Activity className="w-5 h-5" />, glow: "shadow-green-500/5", color: "text-green-600" },
                { label: "Current Pool", value: `₹${analytics?.prizePool || 0}`, icon: <Shield className="w-5 h-5" />, glow: "shadow-accent/5", color: "text-accent" },
                { label: "Impulse Distribution", value: `₹${analytics?.charityTotal || 0}`, icon: <Heart className="w-5 h-5" />, glow: "shadow-red-500/5", color: "text-red-500" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`bg-white rounded-[2.5rem] p-8 border border-border/20 shadow-xl shadow-black/[0.01] hover-lift group ${stat.glow}`}
                >
                  <div className={`w-12 h-12 rounded-2xl bg-surface-alt flex items-center justify-center ${stat.color} mb-6 transition-all duration-500 group-hover:bg-primary group-hover:text-white`}>
                    {stat.icon}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.25em] font-black text-primary/30 mb-1">{stat.label}</div>
                  <div className="text-3xl font-serif font-bold text-primary">{stat.value}</div>
                </motion.div>
              ))}
            </div>

            <div className="bg-white rounded-[3rem] p-10 lg:p-12 border border-border/20 shadow-2xl shadow-black/[0.01] relative overflow-hidden">
               <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full -mr-40 -mt-40 blur-[100px]" />
               <div className="relative z-10 grid lg:grid-cols-2 gap-16">
                  <div className="space-y-8">
                     <h3 className="text-2xl font-serif font-bold">Draw Mechanism Logistics</h3>
                     <div className="space-y-6">
                        {[
                          { label: "Total Sequential Draws", value: analytics?.totalDraws || 0 },
                          { label: "Verified Victories", value: analytics?.totalWinners || 0 },
                          { label: "Total Liquidity Disbursed", value: `₹${analytics?.totalPaidOut || 0}` },
                          { label: "Pending Proof Verification", value: analytics?.pendingVerifications || 0 },
                        ].map((item, i) => (
                          <div key={i} className="flex justify-between items-center py-4 border-b border-border/20">
                             <span className="text-xs uppercase tracking-[0.2em] font-bold text-primary/40">{item.label}</span>
                             <span className="text-lg font-serif font-bold text-primary">{item.value}</span>
                          </div>
                        ))}
                     </div>
                  </div>
                  <div className="bg-surface-alt/40 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center space-y-6 border border-border/30">
                     <div className="w-16 h-16 rounded-[2rem] bg-white text-primary flex items-center justify-center shadow-lg shadow-black/5">
                        <Calendar className="w-8 h-8" />
                     </div>
                     <div>
                        <div className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/40 mb-2">Last Sequence Finalized</div>
                        <div className="text-xl font-serif font-bold text-primary">{analytics?.lastDrawDate ? new Date(analytics.lastDrawDate as string).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'None Registered'}</div>
                     </div>
                     <div className="flex gap-2">
                        {(analytics?.lastDrawNumbers as number[] || [0,0,0,0,0]).map((num, i) => (
                          <div key={i} className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm shadow-md shadow-primary/20">
                            {num}
                          </div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* ════════ PATRON REGISTRY ════════ */}
        {activeTab === "users" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex items-center justify-between mb-8">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30" />
                <input 
                  type="text" 
                  placeholder="Query Registry by Email..." 
                  className="w-full bg-white border border-border/40 rounded-2xl py-4 pl-12 pr-6 text-sm focus:outline-none focus:border-primary transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="bg-white rounded-[3rem] border border-border/20 overflow-hidden shadow-2xl shadow-black/[0.01]">
              <div className="p-8 lg:p-10 border-b border-border/20 bg-surface-alt/20">
                 <h2 className="text-xl font-serif font-bold">Authenticated Patrons</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/40 border-b border-border/20">
                      <th className="p-8">Identity</th>
                      <th className="p-8">Designation</th>
                      <th className="p-8">Authority</th>
                      <th className="p-8">Value Secured</th>
                      <th className="p-8 text-right">Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {initialUsers?.map(u => (
                      <tr key={u.id} className="hover:bg-surface-alt/10 transition-colors">
                        <td className="p-8">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center font-serif font-bold text-primary">
                               {u.email[0].toUpperCase()}
                             </div>
                             <div>
                               <div className="text-sm font-bold text-primary">{u.email}</div>
                               <div className="text-[9px] uppercase tracking-widest text-primary/30 font-bold">{u.id.slice(0, 16)}</div>
                             </div>
                          </div>
                        </td>
                        <td className="p-8">
                           <select
                            defaultValue={u.tier as string}
                            onChange={async (e) => {
                              const res = await updateUserTier(u.id as string, e.target.value);
                              if (res.error) toast("error", "Access Error", res.error);
                              else toast("success", "Designation Altered", `Patron tier updated for ${u.email}`);
                            }}
                            className="bg-surface-alt/50 border border-border/40 text-[10px] rounded-xl px-4 py-2 outline-none text-primary uppercase tracking-widest font-black focus:border-primary transition-all cursor-pointer"
                          >
                            <option value="none">UNRANKED</option>
                            <option value="initiate">INITIATE</option>
                            <option value="patron">PATRON</option>
                            <option value="founder">FOUNDER</option>
                          </select>
                        </td>
                        <td className="p-8">
                           <div className={`inline-flex px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-black border ${u.role === 'admin' ? 'bg-accent/10 text-accent border-accent/20' : 'bg-primary/5 text-primary/40 border-primary/10'}`}>
                             {u.role}
                           </div>
                        </td>
                        <td className="p-8">
                           <div className="text-lg font-serif font-bold text-primary">₹{u.lifetime_winnings}</div>
                           <div className="text-[9px] uppercase tracking-widest text-primary/30 font-bold">{u.draws_participated} DRAW CYCLES</div>
                        </td>
                        <td className="p-8 text-right">
                           <div className="flex justify-end gap-3">
                              <button onClick={() => handleViewScores(u)} className="p-3 bg-surface-alt rounded-2xl text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
                                 <Activity className="w-4 h-4" />
                              </button>
                              <button onClick={async () => {
                                 if (confirm(`Expunge User Identity: ${u.email}?`)) {
                                    const res = await adminDeleteUser(u.id);
                                    if (!res.error) toast("success", "Identity Expunged", "User removed from society records.");
                                 }
                              }} className="p-3 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all shadow-sm">
                                 <Trash2 className="w-4 h-4" />
                              </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ════════ QUANTUM ENGINE ════════ */}
        {activeTab === "draws" && (
           <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
              <div className="grid lg:grid-cols-2 gap-12">
                 {/* Input Phase */}
                 <div className="bg-white rounded-[3rem] p-10 lg:p-12 border border-border/20 shadow-2xl shadow-black/[0.01]">
                    <h2 className="text-2xl font-serif font-bold mb-8 flex items-center gap-3">
                       <Zap className="w-6 h-6 text-yellow-500" /> Sequence Configuration
                    </h2>
                    <div className="space-y-8">
                       <div>
                          <label className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/40 block mb-3">Algorithm Selection</label>
                          <div className="grid grid-cols-1 gap-4">
                             <button className="p-6 bg-primary text-white rounded-[2rem] text-left relative overflow-hidden group shadow-2xl shadow-primary/20">
                                <div className="relative z-10 flex items-center justify-between">
                                   <div>
                                      <div className="text-sm font-bold">Standard Society RNG</div>
                                      <div className="text-[10px] text-white/40 font-medium">Purely cryptographic, non-weighted random generation.</div>
                                   </div>
                                   <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center">
                                      <div className="w-3 h-3 bg-white rounded-full" />
                                   </div>
                                </div>
                             </button>
                             <button className="p-6 bg-surface-alt border border-border/40 rounded-[2rem] text-left hover:border-primary/20 transition-all group">
                                <div className="flex items-center justify-between">
                                   <div>
                                      <div className="text-sm font-bold text-primary/60">Weighted Momentum Bias</div>
                                      <div className="text-[10px] text-primary/20 font-medium whitespace-nowrap">Calibrated towards frequently occurring patron scores.</div>
                                   </div>
                                   <div className="w-8 h-8 rounded-full border border-primary/5 flex items-center justify-center" />
                                </div>
                             </button>
                          </div>
                       </div>
                       
                       <div className="pt-8 border-t border-border/20 grid grid-cols-2 gap-4">
                          <button onClick={handleSimulation} disabled={isSimulating} className="py-5 bg-surface-alt rounded-[2rem] text-[10px] uppercase tracking-[0.3em] font-black text-primary/60 hover:text-primary transition-all flex items-center justify-center gap-3">
                             {isSimulating ? "Simulating..." : <><BarChart3 className="w-4 h-4" /> Run Projection</>}
                          </button>
                          <button onClick={() => setShowPublishConfirm(true)} disabled={isPublishing} className="py-5 bg-primary text-white rounded-[2rem] text-[10px] uppercase tracking-[0.3em] font-black hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3">
                             <Zap className="w-4 h-4" /> Finalize Cycle
                          </button>
                       </div>
                    </div>
                 </div>

                 {/* Projection Area */}
                 <div className="bg-primary-dark text-white rounded-[3rem] p-10 lg:p-12 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-40 -mt-40 blur-[100px]" />
                    <h2 className="text-2xl font-serif font-bold mb-8 relative z-10">Matrix Projections</h2>
                    
                    {!simulation ? (
                       <div className="h-64 flex flex-col items-center justify-center text-center space-y-4 border-2 border-dashed border-white/5 rounded-[2.5rem]">
                          <BarChart3 className="w-12 h-12 text-white/10" />
                          <div className="text-[10px] uppercase tracking-[0.3em] font-black text-white/20">Initiate Projection Sequence</div>
                       </div>
                    ) : (
                       <div className="space-y-6 relative z-10">
                          {[
                            { tier: "5-Match Jackpot", pool: (simulation as any).jackpotPool, winners: (simulation.projectedWinners as any).match5, p: "40%" },
                            { tier: "4-Match Payout", pool: (simulation as any).tier4Pool, winners: (simulation.projectedWinners as any).match4, p: "35%" },
                            { tier: "3-Match Payout", pool: (simulation as any).tier3Pool, winners: (simulation.projectedWinners as any).match3, p: "25%" },
                          ].map((proj, i) => (
                             <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="p-6 bg-white/5 rounded-[2rem] border border-white/10 flex justify-between items-center group">
                                <div>
                                   <div className="text-[10px] uppercase tracking-[0.2em] font-black text-white/30 mb-1">{proj.tier} ({proj.p})</div>
                                   <div className="text-lg font-serif font-bold italic">{proj.winners} Validated Matches</div>
                                </div>
                                <div className="text-right">
                                   <div className="text-2xl font-serif font-bold italic">₹{proj.pool}</div>
                                </div>
                             </motion.div>
                          ))}
                       </div>
                    )}
                 </div>
              </div>
           </motion.div>
        )}

        {/* ════════ PROOF AUDITING ════════ */}
        {activeTab === "verification" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="bg-white rounded-[3rem] border border-border/20 overflow-hidden shadow-2xl shadow-black/[0.01]">
              <div className="p-8 lg:p-10 border-b border-border/20 bg-surface-alt/20 flex items-center justify-between">
                 <h2 className="text-xl font-serif font-bold">Registry Auditing Queue</h2>
                 {pendingCount > 0 && <span className="px-4 py-1.5 bg-red-500 text-white rounded-full text-[9px] uppercase tracking-widest font-black">{pendingCount} Critical Reviews</span>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/40 border-b border-border/20">
                      <th className="p-8">Match Type</th>
                      <th className="p-8">Patron Identity</th>
                      <th className="p-8">Audit Status</th>
                      <th className="p-8">Document Evidence</th>
                      <th className="p-8 text-right">Adjudication</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {initialVerifications?.map(v => (
                       <tr key={v.id} className="hover:bg-surface-alt/10 transition-colors">
                          <td className="p-8">
                             <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/5 text-accent rounded-full text-[10px] font-black uppercase tracking-widest border border-accent/10">
                                <Trophy className="w-3 h-3" /> Tier {v.match_tier}
                             </div>
                          </td>
                          <td className="p-8 text-sm font-bold text-primary">{(v.users as any)?.email}</td>
                          <td className="p-8">
                             <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-bold ${v.status === 'pending_review' ? 'bg-yellow-50 text-yellow-600 border border-yellow-200' : 'bg-primary/5 text-primary/30 border border-primary/10'}`}>
                                <ShieldCheck className="w-3 h-3" /> {v.status === 'pending_review' ? 'UNDER CRITICAL AUDIT' : 'AWAITING UPLOAD'}
                             </div>
                          </td>
                          <td className="p-8">
                             {v.proof_url ? (
                               <a href={v.proof_url as string} target="_blank" className="text-[10px] uppercase tracking-[0.2em] font-black text-primary hover:underline flex items-center gap-2">
                                  View Evidence <ArrowUpRight className="w-3 h-3" />
                               </a>
                             ) : <span className="text-[10px] text-primary/20 tracking-widest font-black uppercase">Expunged</span>}
                          </td>
                          <td className="p-8 text-right">
                             {v.status === 'pending_review' && (
                               <div className="flex justify-end gap-3">
                                  <button onClick={() => handleVerification(v.id, 'approved')} className="px-5 py-3 bg-primary text-white text-[10px] uppercase tracking-widest font-black rounded-xl shadow-lg shadow-primary/10 hover:bg-primary-dark transition-all">
                                     Approve
                                  </button>
                                  <button onClick={() => handleVerification(v.id, 'rejected')} className="px-5 py-3 bg-red-50 text-red-500 text-[10px] uppercase tracking-widest font-black rounded-xl hover:bg-red-500 hover:text-white transition-all">
                                     Reject
                                  </button>
                               </div>
                             )}
                          </td>
                       </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

      </main>

      {/* ═══ GLOBAL SYSTEM TOASTS / MODALS ═══ */}
      <AnimatePresence>
        {showPublishConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-primary-dark/80 backdrop-blur-xl flex items-center justify-center z-[1000] p-6" onClick={() => setShowPublishConfirm(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-[3rem] p-12 max-w-lg w-full shadow-2xl" onClick={e => e.stopPropagation()}>
               <div className="w-16 h-16 rounded-[2rem] bg-red-50 flex items-center justify-center text-red-500 mb-8 border border-red-100">
                  <AlertTriangle className="w-8 h-8" />
               </div>
               <h2 className="text-3xl font-serif font-bold text-primary mb-4">Execute Final Cycle</h2>
               <p className="text-primary/50 text-sm leading-relaxed mb-10">
                  You are about to commit the current draw sequence to the public ledger. This will trigger cryptographic matching, generate winners, and update the society's payout registry. This action is **permanent**.
               </p>
               <div className="flex gap-4">
                  <button onClick={() => setShowPublishConfirm(false)} className="flex-1 py-5 bg-surface-alt rounded-[2rem] text-[11px] uppercase tracking-[0.3em] font-black text-primary/60 hover:text-primary transition-all">
                     Abort Sequence
                  </button>
                  <button onClick={handlePublish} className="flex-1 py-5 bg-primary text-white rounded-[2rem] text-[11px] uppercase tracking-[0.3em] font-black hover:bg-primary-dark transition-all shadow-xl shadow-primary/30">
                     Command Execute
                  </button>
               </div>
            </motion.div>
          </motion.div>
        )}

        {editingUser && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-primary-dark/80 backdrop-blur-xl flex items-center justify-center z-[1000] p-6" onClick={() => { setEditingUser(null); setUserScores([]); }}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-[3rem] p-12 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative" onClick={e => e.stopPropagation()}>
                 <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-[80px]" />
                 <h2 className="text-2xl font-serif font-bold mb-1 relative z-10">Historical Round Registry</h2>
                 <p className="text-[10px] uppercase tracking-[0.3em] font-black text-primary/30 mb-10 relative z-10">{editingUser.email}</p>
                 
                 <div className="space-y-4 relative z-10">
                    {loadingScores ? (
                       <div className="py-20 flex flex-col items-center gap-4 text-primary/20">
                          <Activity className="w-12 h-12 animate-pulse" />
                          <div className="text-[10px] uppercase tracking-widest font-black">Syncing Vault Data...</div>
                       </div>
                    ) : userScores.map(s => (
                       <div key={s.id as string} className="p-6 bg-surface-alt/40 border border-border/20 rounded-[2.5rem] flex flex-col md:flex-row gap-6 md:items-center justify-between group hover:border-primary/20 transition-all">
                          <div className="flex-1 grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                               <label className="text-[8px] uppercase tracking-widest font-black text-primary/30 ml-2">Points</label>
                               <input type="number" defaultValue={s.score as number} id={`s-${s.id}`} className="w-full bg-white border border-border/40 px-4 py-3 rounded-xl text-sm font-bold focus:border-primary focus:outline-none" />
                            </div>
                            <div className="space-y-2">
                               <label className="text-[8px] uppercase tracking-widest font-black text-primary/30 ml-2">Auth Date</label>
                               <input type="date" defaultValue={s.date_played as string} id={`d-${s.id}`} className="w-full bg-white border border-border/40 px-4 py-3 rounded-xl text-xs font-bold focus:border-primary focus:outline-none" />
                            </div>
                          </div>
                          <div className="flex gap-2">
                             <button onClick={async () => {
                                const sc = document.getElementById(`s-${s.id}`) as HTMLInputElement;
                                const dt = document.getElementById(`d-${s.id}`) as HTMLInputElement;
                                const res = await adminUpdateScore(s.id as string, parseInt(sc.value), dt.value);
                                if (!res.error) toast("success", "Registry Synced", "Record updated.");
                             }} className="px-4 py-3 bg-primary text-white rounded-xl text-[9px] uppercase tracking-widest font-black hover:bg-primary-dark transition-all">Save</button>
                             <button onClick={async () => {
                                if (confirm("Remove this entry?")) {
                                   const res = await adminDeleteScore(s.id as string);
                                   if (!res.error) setUserScores(p => p.filter(x => x.id !== s.id));
                                }
                             }} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm">
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>
                    ))}
                 </div>

                 <button onClick={() => { setEditingUser(null); setUserScores([]); }} className="mt-12 w-full py-5 bg-primary text-white rounded-[2rem] text-[11px] uppercase tracking-[0.3em] font-black hover:bg-primary-dark transition-all shadow-xl shadow-primary/10">
                    Finalize Audits
                 </button>
              </motion.div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
