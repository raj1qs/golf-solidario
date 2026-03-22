"use client";

import { useState, useEffect } from "react";
import { Users, ArrowLeft, Heart, Calendar, MapPin, DollarSign } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { updateUserCharity, makeDonation } from "@/app/actions/charities";
import { useToast } from "@/app/components/Toast";
import { useParams, useRouter } from "next/navigation";

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function CharityProfile() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [charity, setCharity] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [selectedCharityId, setSelectedCharityId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      
      const { data } = await supabase.from('charities').select('*').eq('id', id).single();
      if (data) setCharity(data);

      // Fetch upcoming events
      const { data: eventData } = await supabase
        .from('charity_events')
        .select('*')
        .eq('charity_id', id)
        .gte('event_date', new Date().toISOString().split('T')[0])
        .order('event_date', { ascending: true });
      if (eventData) setEvents(eventData);

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        const { data: profile } = await supabase.from('users').select('selected_charity').eq('id', session.user.id).single();
        if (profile?.selected_charity) {
          setSelectedCharityId(profile.selected_charity);
        }
      }
      
      setLoading(false);
    }
    fetchData();
  }, [id]);

  const handleSelectCharity = async () => {
    if (!user) {
      toast("info", "Authentication Required", "Please sign in to select a charity.");
      return;
    }
    setIsUpdating(true);
    const result = await updateUserCharity(id);
    if (result.success) {
      setSelectedCharityId(id);
      toast("success", "Portfolio Updated", "Your contribution has been uniquely routed.");
    } else {
      toast("error", "Error", result.error || "Failed to route contribution.");
    }
    setIsUpdating(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-text-muted tracking-widest uppercase text-xs animate-pulse">Loading Foundation Data...</div>
      </div>
    );
  }

  if (!charity) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-3xl font-serif mb-4">Foundation Not Found</h1>
        <p className="text-text-muted mb-8">We could not locate this portfolio in our records.</p>
        <button onClick={() => router.back()} className="text-primary hover:underline text-sm font-medium">Return to Directory</button>
      </div>
    );
  }

  const isSelected = selectedCharityId === id;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <nav className="border-b border-border bg-surface sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/charities" className="text-sm font-medium text-text-muted hover:text-foreground transition-colors flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Portfolios
          </a>
          <div className="flex items-center gap-6 text-sm font-medium text-text-muted">
            <a href="/" className="hover:text-foreground transition-colors">Home</a>
            <a href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</a>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 pt-16">
        <div className="bg-surface border border-border/50 rounded-2xl overflow-hidden relative">
          
          {/* Hero Image */}
          {charity.image_url && (
            <div className="relative h-64 w-full overflow-hidden">
              <img 
                src={charity.image_url} 
                alt={charity.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
            </div>
          )}

          <div className={`${charity.image_url ? 'p-10 md:p-14 -mt-16 relative z-10' : 'p-10 md:p-14'}`}>
            {/* Subtle background glow */}
            {!charity.image_url && (
              <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            )}

            <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-12 relative z-10">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-background border border-border/50 text-xs tracking-widest uppercase px-4 py-1.5 rounded-sm text-primary font-bold">{charity.category}</span>
                  {charity.featured && (
                    <span className="bg-accent/10 border border-accent/30 text-accent text-[8px] tracking-widest uppercase px-3 py-1 rounded-full font-bold">★ Featured</span>
                  )}
                </div>
                <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-4 leading-tight">{charity.name}</h1>
                <div className="flex items-center gap-2 text-text-muted text-sm border border-border rounded-full px-4 py-1.5 w-fit">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="font-medium text-foreground">{charity.active_patrons}</span> Active Patrons Supporting
                </div>
              </div>

              <div className="w-full md:w-72 shrink-0 bg-background rounded-xl p-6 border border-border/40 text-center flex flex-col items-center">
                <span className="text-[10px] tracking-widest uppercase text-text-muted font-bold mb-2">Community Raised</span>
                <div className="text-2xl font-serif text-foreground mb-4">£{charity.raised_amount}</div>
                
                <div className="w-full h-1.5 bg-surface-alt rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-primary relative overflow-hidden" style={{ width: `${Math.min(100, (charity.raised_amount / charity.goal_amount) * 100)}%` }}>
                    <div className="absolute top-0 left-0 bottom-0 right-0 bg-white/20 -skew-x-12 translate-x-full" />
                  </div>
                </div>
                <div className="text-xs text-text-muted flex justify-between w-full">
                  <span>0</span>
                  <span>Goal: £{charity.goal_amount}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="prose prose-invert prose-p:text-text-muted prose-p:leading-relaxed prose-p:font-light max-w-none mb-12 relative z-10">
              <h3 className="text-xl font-serif text-foreground mb-4 border-b border-border/50 pb-4">About the Foundation</h3>
              <p className="whitespace-pre-line text-lg">{charity.description}</p>
            </div>

            {/* Upcoming Events */}
            {events.length > 0 && (
              <div className="mb-12 relative z-10">
                <h3 className="text-xl font-serif text-foreground mb-6 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" /> Upcoming Events & Golf Days
                </h3>
                <div className="space-y-3">
                  {events.map((evt: any) => (
                    <div key={evt.id} className="bg-background/80 border border-border/30 rounded-xl p-5 hover:border-primary/20 transition-all">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-base font-serif text-foreground mb-1">{evt.title}</h4>
                          {evt.description && <p className="text-sm text-text-muted/70 mb-2">{evt.description}</p>}
                          <div className="flex items-center gap-4 text-xs text-text-muted/60">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-primary" /> {new Date(evt.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            {evt.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-accent" /> {evt.location}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Independent Donation */}
            {user && (
              <div className="bg-background/60 border border-border/30 rounded-xl p-6 mb-12 relative z-10">
                <h3 className="text-base font-serif mb-2 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400" /> Make an Independent Donation
                </h3>
                <p className="text-xs text-text-muted/50 mb-4">A direct contribution to this foundation, separate from your subscription.</p>
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted/40 text-sm">£</span>
                    <input
                      type="number"
                      min={1}
                      placeholder="50"
                      id="detail-donation-amount"
                      className="w-full bg-surface border border-border/40 rounded-xl pl-7 pr-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary transition-all"
                    />
                  </div>
                  <button
                    onClick={async () => {
                      const el = document.getElementById('detail-donation-amount') as HTMLInputElement;
                      const amount = parseInt(el?.value);
                      if (!amount || amount <= 0) {
                        toast("error", "Invalid Amount", "Enter a valid donation amount.");
                        return;
                      }
                      const res = await makeDonation(id, amount);
                      if (res.success) {
                        toast("success", "Donation Confirmed", `£${amount} donated to ${charity.name}. Thank you!`);
                        el.value = '';
                      } else {
                        toast("error", "Failed", res.error || "Try again.");
                      }
                    }}
                    className="px-8 py-3 bg-primary-dark text-white rounded-xl text-[9px] tracking-[0.2em] uppercase font-bold hover:bg-primary transition-all flex items-center gap-2 btn-glow"
                  >
                    <Heart className="w-3.5 h-3.5" /> Donate Now
                  </button>
                </div>
              </div>
            )}

            {/* Select Charity */}
            <div className="border-t border-border/50 pt-10 flex justify-center relative z-10">
              {isSelected ? (
                <div className="w-full max-w-md bg-primary/10 border border-primary/30 rounded-xl p-6 text-center">
                  <Heart className="w-8 h-8 text-primary mx-auto mb-3 fill-primary/20" />
                  <h4 className="text-foreground font-semibold mb-1">Actively Supporting</h4>
                  <p className="text-sm text-text-muted">A portion of your monthly membership is uniquely routed here.</p>
                </div>
              ) : (
                <div className="text-center w-full max-w-md">
                  <p className="text-text-muted text-sm mb-6">Want to direct your philanthropic impact here?</p>
                  <button 
                    onClick={handleSelectCharity}
                    disabled={isUpdating}
                    className="w-full bg-primary text-white py-4 rounded-full text-xs tracking-widest uppercase font-bold hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 btn-glow"
                  >
                    {isUpdating ? 'Routing...' : 'Route My Contribution Here'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
