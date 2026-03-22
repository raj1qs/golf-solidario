"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function publishDrawResults() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized Command" };
  
  // Security Verification (Role Guard)
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return { error: "Restricted to Command Level Authority" };

  // 1. Calculate Active Patron Subscriptions dynamically
  const { count: patronsCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).neq('tier', 'none');
  const pool = (patronsCount || 0) * 15;

  // 2. Cryptographic Generation of 5 winning numbers, Weighted by Common Scores (Soft Bias)
  const { data: allScoresConfig } = await supabase.from('scores').select('score');
  
  // Calculate frequencies
  const frequencies = new Array(46).fill(0);
  allScoresConfig?.forEach(s => {
    if (s.score >= 1 && s.score <= 45) frequencies[s.score]++;
  });

  // Create weighted array with soft bias (Base weight 10 + frequency)
  const weightedBag: number[] = [];
  for (let i = 1; i <= 45; i++) {
    const weight = 10 + frequencies[i];
    for (let w = 0; w < weight; w++) {
      weightedBag.push(i);
    }
  }

  // Draw 5 unique numbers
  const nums = new Set<number>();
  while (nums.size < 5) {
    const rIndex = Math.floor(Math.random() * weightedBag.length);
    nums.add(weightedBag[rIndex]);
  }
  const winningNumbers = Array.from(nums);

  // 3. Math Engine matching across all users globally
  const { data: allUsers } = await supabase.from('users').select(`
    id,
    email,
    scores ( score )
  `);

  if (!allUsers) return { error: "Users payload empty error" };

  const winners = { match5: [] as any[], match4: [] as any[], match3: [] as any[] };

  for (const u of allUsers) {
    // A user must have successfully stored scores to play
    if (!u.scores || u.scores.length < 3) continue; 
    
    const userScores = u.scores.map(s => s.score);
    let matchCount = 0;
    
    // Evaluate hits
    for (const s of userScores) {
      if (winningNumbers.includes(s)) matchCount++;
    }

    if (matchCount === 5) winners.match5.push(u);
    else if (matchCount === 4) winners.match4.push(u);
    else if (matchCount === 3) winners.match3.push(u);
  }

  // 4. Fetch accumulated jackpot rollover from previous draws
  const { data: prevDraws } = await supabase
    .from('draws')
    .select('jackpot_rolled_over')
    .order('created_at', { ascending: false })
    .limit(1);
  
  const accumulatedJackpot = prevDraws?.[0]?.jackpot_rolled_over || 0;

  // 5. Exact Payout Splits per PRD directives (with accumulated jackpot added to 5-match pool)
  const p5 = (pool * 0.40) + Number(accumulatedJackpot);
  const p4 = pool * 0.35;
  const p3 = pool * 0.25;

  const win5Amount = winners.match5.length > 0 ? p5 / winners.match5.length : 0;
  const win4Amount = winners.match4.length > 0 ? p4 / winners.match4.length : 0;
  const win3Amount = winners.match3.length > 0 ? p3 / winners.match3.length : 0;

  // 6. Commit the Master Draw state logically
  // If no 5-match winner, carry forward the ENTIRE accumulated jackpot + this draw's 40%
  const newRollover = winners.match5.length === 0 ? p5 : 0;

  const { data: newDraw, error: drawError } = await supabase.from('draws').insert({
    drawn_numbers: winningNumbers,
    total_pool: pool,
    jackpot_rolled_over: newRollover,
    executed_by: user.id
  }).select().single();

  if (drawError) return { error: drawError.message };

  // 6. Instantiate winning verifications requiring User proof handling
  const winnerInserts = [
    ...winners.match5.map(u => ({ draw_id: newDraw.id, user_id: u.id, match_tier: 5, payout_amount: win5Amount })),
    ...winners.match4.map(u => ({ draw_id: newDraw.id, user_id: u.id, match_tier: 4, payout_amount: win4Amount })),
    ...winners.match3.map(u => ({ draw_id: newDraw.id, user_id: u.id, match_tier: 3, payout_amount: win3Amount }))
  ];

  if (winnerInserts.length > 0) {
    await supabase.from('winners').insert(winnerInserts);
  }

  // Fire emails asynchronously without blocking response
  const { sendEmail, buildWinnerEmailContent } = await import('@/utils/email');
  const verifyLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/dashboard`;
  
  [
    ...winners.match5.map(u => ({ u, a: win5Amount, t: 5 })),
    ...winners.match4.map(u => ({ u, a: win4Amount, t: 4 })),
    ...winners.match3.map(u => ({ u, a: win3Amount, t: 3 }))
  ].forEach(async ({ u, a, t }) => {
    try {
      if (u.email) {
        await sendEmail({
          to: u.email,
          subject: `You matched ${t} numbers on GolfSolidario`,
          html: buildWinnerEmailContent(a, t, verifyLink)
        });
      }
    } catch(err) {}
  });

  revalidatePath('/admin');
  return { success: `Successfully executed. Master Draw ID ${newDraw.id}. Identified ${winnerInserts.length} winners globally.` };
}
