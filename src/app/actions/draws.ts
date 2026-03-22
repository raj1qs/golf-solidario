"use server";

import { createClient } from "@/utils/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createServiceClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function roundMoney(n: number) {
  return Math.round(n * 100) / 100;
}

export async function publishDrawResults() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Unauthorized Command" };

    const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
    if (profile?.role !== "admin") return { error: "Restricted to Command Level Authority" };

    const service = getServiceSupabase();
    const admin = service ?? supabase;

    const { count: patronsCount } = await admin
      .from("users")
      .select("*", { count: "exact", head: true })
      .neq("tier", "none");
    const pool = (patronsCount || 0) * 15;

    const { data: allScoresConfig } = await admin.from("scores").select("score");

    const frequencies = new Array(46).fill(0);
    allScoresConfig?.forEach((s) => {
      if (s.score >= 1 && s.score <= 45) frequencies[s.score]++;
    });

    const weightedBag: number[] = [];
    for (let i = 1; i <= 45; i++) {
      const weight = 10 + frequencies[i];
      for (let w = 0; w < weight; w++) {
        weightedBag.push(i);
      }
    }

    const pickRandom = () => {
      if (weightedBag.length === 0) return Math.floor(Math.random() * 45) + 1;
      return weightedBag[Math.floor(Math.random() * weightedBag.length)];
    };

    const nums = new Set<number>();
    let guard = 0;
    while (nums.size < 5 && guard++ < 500) {
      nums.add(pickRandom());
    }
    if (nums.size < 5) {
      while (nums.size < 5) {
        nums.add(Math.floor(Math.random() * 45) + 1);
      }
    }
    const winningNumbers = Array.from(nums);

    const { data: userRows } = await admin.from("users").select("id, email");
    const registry = userRows ?? [];

    const { data: scoreRows } = await admin
      .from("scores")
      .select("user_id, score, date_played, created_at");

    const byUser = new Map<string, { score: number; date_played: string; created_at: string }[]>();
    for (const row of scoreRows || []) {
      const uid = row.user_id as string;
      if (!byUser.has(uid)) byUser.set(uid, []);
      byUser.get(uid)!.push({
        score: row.score as number,
        date_played: row.date_played as string,
        created_at: (row.created_at as string) ?? "",
      });
    }

    for (const [, arr] of byUser) {
      arr.sort((a, b) => {
        const byDate = new Date(b.date_played).getTime() - new Date(a.date_played).getTime();
        if (byDate !== 0) return byDate;
        const ac = a.created_at ? new Date(a.created_at).getTime() : 0;
        const bc = b.created_at ? new Date(b.created_at).getTime() : 0;
        return bc - ac;
      });
      while (arr.length > 5) arr.pop();
    }

    const winners = {
      match5: [] as { id: string; email: string }[],
      match4: [] as { id: string; email: string }[],
      match3: [] as { id: string; email: string }[],
    };

    for (const u of registry) {
      const latest = byUser.get(u.id as string) || [];
      if (latest.length < 3) continue;

      const picks = latest.map((s) => s.score);
      let matchCount = 0;
      for (const s of picks) {
        if (winningNumbers.includes(s)) matchCount++;
      }

      const row = { id: u.id as string, email: u.email as string };
      if (matchCount === 5) winners.match5.push(row);
      else if (matchCount === 4) winners.match4.push(row);
      else if (matchCount === 3) winners.match3.push(row);
    }

    const { data: prevDraws } = await admin
      .from("draws")
      .select("jackpot_rolled_over")
      .order("executed_at", { ascending: false })
      .limit(1);

    const accumulatedJackpot = prevDraws?.[0]?.jackpot_rolled_over || 0;

    const p5 = pool * 0.4 + Number(accumulatedJackpot);
    const p4 = pool * 0.35;
    const p3 = pool * 0.25;

    const win5Amount = roundMoney(winners.match5.length > 0 ? p5 / winners.match5.length : 0);
    const win4Amount = roundMoney(winners.match4.length > 0 ? p4 / winners.match4.length : 0);
    const win3Amount = roundMoney(winners.match3.length > 0 ? p3 / winners.match3.length : 0);

    const newRollover = winners.match5.length === 0 ? p5 : 0;

    const { data: newDraw, error: drawError } = await admin
      .from("draws")
      .insert({
        drawn_numbers: winningNumbers,
        total_pool: pool,
        jackpot_rolled_over: newRollover,
        executed_by: user.id,
      })
      .select()
      .single();

    if (drawError) return { error: drawError.message };
    if (!newDraw) return { error: "Draw was not persisted." };

    const winnerInserts = [
      ...winners.match5.map((u) => ({
        draw_id: newDraw.id,
        user_id: u.id,
        match_tier: 5,
        payout_amount: roundMoney(win5Amount),
      })),
      ...winners.match4.map((u) => ({
        draw_id: newDraw.id,
        user_id: u.id,
        match_tier: 4,
        payout_amount: roundMoney(win4Amount),
      })),
      ...winners.match3.map((u) => ({
        draw_id: newDraw.id,
        user_id: u.id,
        match_tier: 3,
        payout_amount: roundMoney(win3Amount),
      })),
    ];

    if (winnerInserts.length > 0) {
      const { error: winnersError } = await admin.from("winners").insert(winnerInserts);
      if (winnersError) return { error: winnersError.message };
    }

    const { sendEmail, buildWinnerEmailContent } = await import("@/utils/email");
    const verifyLink = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/dashboard`;

    [
      ...winners.match5.map((u) => ({ u, a: win5Amount, t: 5 })),
      ...winners.match4.map((u) => ({ u, a: win4Amount, t: 4 })),
      ...winners.match3.map((u) => ({ u, a: win3Amount, t: 3 })),
    ].forEach(async ({ u, a, t }) => {
      try {
        if (u.email) {
          await sendEmail({
            to: u.email,
            subject: `You matched ${t} numbers on GolfSolidario`,
            html: buildWinnerEmailContent(a, t, verifyLink),
          });
        }
      } catch {
        /* non-blocking */
      }
    });

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    return {
      success: `Successfully executed. Master Draw ID ${newDraw.id}. Identified ${winnerInserts.length} winners globally.`,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { error: message };
  }
}
