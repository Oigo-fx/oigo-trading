
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "../lib/supabase/client";

type Bot = {
  id: string;
  name: string;
  pair: string;
  strategy: string;
  status: string;
  wins: number;
  losses: number;
  profit: number;
};

type BotTrade = {
  id: string;
  bot_id: string | null;
  bot_name: string | null;
  pair: string;
  side: string;
  pnl: number | null;
  status: string;
  opened_at: string;
  closed_at: string | null;
};

export default function PerformancePage() {
  const supabase = useMemo(() => createClient(), []);

  const [bots, setBots] = useState<Bot[]>([]);
  const [trades, setTrades] = useState<BotTrade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadPerformance = useCallback(async () => {
    setError("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        window.location.href = "/login";
        return;
      }

      const [botsResult, tradesResult] = await Promise.all([
        supabase
          .from("bot_configs")
          .select("id, name, pair, strategy, status, wins, losses, profit")
          .eq("user_id", authData.user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("bot_trades")
          .select("id, bot_id, bot_name, pair, side, pnl, status, opened_at, closed_at")
          .eq("user_id", authData.user.id)
          .order("opened_at", { ascending: false })
          .limit(100),
      ]);

      if (botsResult.error) throw botsResult.error;
      if (tradesResult.error) throw tradesResult.error;

      setBots((botsResult.data ?? []) as Bot[]);
      setTrades((tradesResult.data ?? []) as BotTrade[]);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err: unknown) {
      console.error("Performance loading error:", err);
     const problem = err as {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
};

setError([
  problem.message ?? "Unknown database error",
  problem.details ?? "",
  problem.hint ?? "",
  problem.code ? "Code: " + problem.code : "",
].filter(Boolean).join(" | "));
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadPerformance();
  }, [loadPerformance]);

  const runningBots = bots.filter(
    (bot) => bot.status === "RUNNING"
  ).length;

  const pausedBots = bots.filter(
    (bot) => bot.status === "PAUSED"
  ).length;

  const stoppedBots = bots.filter(
    (bot) => bot.status === "STOPPED"
  ).length;

  const closedTrades = trades.filter(
    (trade) => trade.status === "CLOSED"
  );

  const openTrades = trades.filter(
    (trade) => trade.status === "OPEN"
  );

  const totalProfit = closedTrades.reduce(
    (total, trade) => total + Number(trade.pnl ?? 0),
    0
  );

  const winningTrades = closedTrades.filter(
    (trade) => Number(trade.pnl ?? 0) > 0
  ).length;

  const losingTrades = closedTrades.filter(
    (trade) => Number(trade.pnl ?? 0) < 0
  ).length;

  const winRate =
    closedTrades.length > 0
      ? (winningTrades / closedTrades.length) * 100
      : 0;

  function money(value: number) {
    return `$${value.toFixed(2)}`;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d16] text-white flex items-center justify-center">
        Loading performance centre...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d16] text-white p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-3xl font-black text-green-400">
              OIGO PERFORMANCE CENTRE
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Your demo bot and trading performance overview
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={loadPerformance}
              className="bg-green-600 hover:bg-green-700 rounded-lg px-4 py-2 font-bold"
            >
              REFRESH
            </button>

            <a
              href="/"
              className="bg-gray-700 hover:bg-gray-600 rounded-lg px-4 py-2 font-bold"
            >
              DASHBOARD
            </a>
          </div>
        </header>

        <div className="bg-green-950/40 border border-green-800 rounded-xl p-4">
          <p className="font-bold text-green-400">DEMO PERFORMANCE</p>
          <p className="text-sm text-gray-300 mt-1">
            Statistics are calculated from your saved demo bot records.
            They are not verified live broker results.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-500 rounded-xl p-4">
            <p className="font-bold text-red-400">Could not load performance</p>
            <p className="text-sm text-red-200 mt-2 break-words">{error}</p>
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Metric title="TOTAL BOTS" value={String(bots.length)} color="text-blue-400" />
          <Metric title="RUNNING BOTS" value={String(runningBots)} color="text-green-400" />
          <Metric title="PAUSED BOTS" value={String(pausedBots)} color="text-yellow-400" />
          <Metric title="STOPPED BOTS" value={String(stoppedBots)} color="text-red-400" />
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Metric
            title="CLOSED DEMO TRADES"
            value={String(closedTrades.length)}
            color="text-blue-400"
          />
          <Metric
            title="OPEN DEMO TRADES"
            value={String(openTrades.length)}
            color="text-yellow-400"
          />
          <Metric
            title="WINNING TRADES"
            value={String(winningTrades)}
            color="text-green-400"
          />
          <Metric
            title="LOSING TRADES"
            value={String(losingTrades)}
            color="text-red-400"
          />
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">TOTAL CLOSED DEMO PROFIT / LOSS</p>
            <h2 className={`text-3xl font-black mt-3 ${
              totalProfit >= 0 ? "text-green-400" : "text-red-400"
            }`}>
              {money(totalProfit)}
            </h2>
          </div>

          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">DEMO WIN RATE</p>
            <h2 className="text-3xl font-black text-blue-400 mt-3">
              {winRate.toFixed(1)}%
            </h2>
          </div>
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <h2 className="text-xl font-bold mb-4">INDIVIDUAL BOT PERFORMANCE</h2>

          {bots.length === 0 ? (
            <p className="text-gray-400 text-sm">No saved bots found yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="p-3">Bot</th>
                    <th className="p-3">Pair</th>
                    <th className="p-3">Strategy</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Wins</th>
                    <th className="p-3">Losses</th>
                    <th className="p-3">Recorded P/L</th>
                  </tr>
                </thead>

                <tbody>
                  {bots.map((bot) => (
                    <tr key={bot.id} className="border-b border-gray-800">
                      <td className="p-3 font-bold">{bot.name}</td>
                      <td className="p-3">{bot.pair}</td>
                      <td className="p-3">{bot.strategy}</td>
                      <td className={`p-3 font-bold ${
                        bot.status === "RUNNING"
                          ? "text-green-400"
                          : bot.status === "PAUSED"
                          ? "text-yellow-400"
                          : "text-red-400"
                      }`}>
                        {bot.status}
                      </td>
                      <td className="p-3 text-green-400">{bot.wins ?? 0}</td>
                      <td className="p-3 text-red-400">{bot.losses ?? 0}</td>
                      <td className="p-3">{money(Number(bot.profit ?? 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <h2 className="text-xl font-bold mb-4">RECENT BOT TRADING ACTIVITY</h2>

          {trades.length === 0 ? (
            <p className="text-gray-400 text-sm">No bot trading activity recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="p-3">Bot</th>
                    <th className="p-3">Pair</th>
                    <th className="p-3">Direction</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">P/L</th>
                    <th className="p-3">Opened</th>
                  </tr>
                </thead>

                <tbody>
                  {trades.map((trade) => (
                    <tr key={trade.id} className="border-b border-gray-800">
                      <td className="p-3">{trade.bot_name ?? "Demo Bot"}</td>
                      <td className="p-3">{trade.pair}</td>
                      <td className={`p-3 font-bold ${
                        trade.side === "BUY" ? "text-green-400" : "text-red-400"
                      }`}>
                        {trade.side}
                      </td>
                      <td className="p-3">{trade.status}</td>
                      <td className={`p-3 font-bold ${
                        Number(trade.pnl ?? 0) >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}>
                        {money(Number(trade.pnl ?? 0))}
                      </td>
                      <td className="p-3 text-gray-400">
                        {new Date(trade.opened_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="text-xs text-gray-500 text-center">
          Last refreshed: {lastUpdated}
        </p>

        <footer className="text-center text-xs text-gray-500 py-3">
          OIGO TRADING © 2026 | DEMO PERFORMANCE
        </footer>
      </div>
    </main>
  );
}

function Metric({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
      <p className="text-xs text-gray-400">{title}</p>
      <h2 className={`text-3xl font-black mt-3 ${color}`}>{value}</h2>
    </div>
  );
}
