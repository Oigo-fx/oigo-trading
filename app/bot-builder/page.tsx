
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "../lib/supabase/client";

const PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD"];

const STRATEGIES = [
  "Trend Following",
  "Moving Average Crossover",
  "RSI",
  "Breakout",
];

const TIMEFRAMES = ["1m", "5m", "15m", "30m", "1H", "4H"];

type Bot = {
  id: string;
  name: string;
  pair: string;
  strategy: string;
  timeframe: string;
  risk_percent: number;
  stop_pips: number;
  target_pips: number;
  status: string;
};

export default function BotBuilderPage() {
  const supabase = useMemo(() => createClient(), []);

  const [userId, setUserId] = useState("");
  const [bots, setBots] = useState<Bot[]>([]);
  const [name, setName] = useState("My Custom Bot");
  const [pair, setPair] = useState("EUR/USD");
  const [strategy, setStrategy] = useState("Trend Following");
  const [timeframe, setTimeframe] = useState("15m");
  const [risk, setRisk] = useState("1");
  const [stopLoss, setStopLoss] = useState("20");
  const [takeProfit, setTakeProfit] = useState("40");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBots = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("bot_configs")
      .select("id, name, pair, strategy, timeframe, risk_percent, stop_pips, target_pips, status")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      setError("Could not load bots: " + error.message);
      return;
    }

    setBots((data || []) as Bot[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        setError("Please log in to use Bot Builder.");
        return;
      }

      setUserId(data.user.id);
      await loadBots(data.user.id);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [supabase, loadBots]);

  async function createBot() {
    setMessage("");
    setError("");

    const riskValue = Number(risk);
    const stopValue = Number(stopLoss);
    const targetValue = Number(takeProfit);

    if (!name.trim()) {
      setError("Enter a name for your bot.");
      return;
    }

    if (!Number.isFinite(riskValue) || riskValue <= 0 || riskValue > 100) {
      setError("Risk must be greater than 0 and no more than 100%.");
      return;
    }

    if (!Number.isFinite(stopValue) || stopValue <= 0) {
      setError("Enter a valid stop-loss distance.");
      return;
    }

    if (!Number.isFinite(targetValue) || targetValue <= 0) {
      setError("Enter a valid take-profit distance.");
      return;
    }

    if (!userId) {
      setError("Please log in first.");
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("bot_configs")
      .insert({
        user_id: userId,
        name: name.trim(),
        pair,
        strategy,
        timeframe,
        risk_percent: riskValue,
        stop_pips: stopValue,
        target_pips: targetValue,
        status: "STOPPED",
        wins: 0,
        losses: 0,
        profit: 0,
      });

    if (error) {
      setError("Could not create bot: " + error.message);
    } else {
      setMessage("Your custom bot was created successfully!");
      setName("My Custom Bot");
      await loadBots(userId);
    }

    setSaving(false);
  }

  async function deleteBot(id: string) {
    setMessage("");
    setError("");

    const { error } = await supabase
      .from("bot_configs")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setError("Could not delete bot: " + error.message);
      return;
    }

    setMessage("Bot configuration deleted.");
    await loadBots(userId);
  }

  return (
    <main className="min-h-screen bg-[#080d16] text-white p-4 md:p-7">
      <div className="max-w-6xl mx-auto space-y-6">

        <a href="/" className="text-green-400 text-sm font-bold">
          ← Back to Dashboard
        </a>

        <header className="border-b border-gray-800 pb-5">
          <p className="text-green-400 text-xs font-bold tracking-widest">
            OIGO TRADING PLATFORM
          </p>
          <h1 className="text-3xl md:text-4xl font-black mt-2">
            BOT BUILDER
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            Design and save your own automated trading bot configurations.
          </p>
        </header>

        <div className="rounded-xl border border-yellow-700 bg-yellow-950/30 p-4">
          <p className="font-bold text-yellow-400">DEMO CONFIGURATION ONLY</p>
          <p className="text-sm text-gray-300 mt-1">
            This builder saves bot settings. It does not execute real broker
            trades or automatically start a bot.
          </p>
        </div>

        {message && (
          <div className="rounded-lg border border-green-600 bg-green-950/40 p-4 text-green-300">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-600 bg-red-950/40 p-4 text-red-300 break-words">
            {error}
          </div>
        )}

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5 md:p-7">
          <h2 className="text-xl font-bold mb-6">
            Create Your Custom Bot
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <label className="text-sm text-gray-300">
              Bot Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter bot name"
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              />
            </label>

            <label className="text-sm text-gray-300">
              Currency Pair
              <select
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              >
                {PAIRS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="text-sm text-gray-300">
              Trading Strategy
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              >
                {STRATEGIES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="text-sm text-gray-300">
              Timeframe
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              >
                {TIMEFRAMES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="text-sm text-gray-300">
              Risk Percentage (%)
              <input
                type="number"
                min="0.01"
                max="100"
                step="0.1"
                value={risk}
                onChange={(e) => setRisk(e.target.value)}
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              />
            </label>

            <label className="text-sm text-gray-300">
              Stop Loss (pips)
              <input
                type="number"
                min="1"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              />
            </label>

            <label className="text-sm text-gray-300 md:col-span-2">
              Take Profit (pips)
              <input
                type="number"
                min="1"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full mt-2 p-3 rounded-lg bg-[#080d16] border border-gray-700 text-white"
              />
            </label>

          </div>

          <button
            onClick={createBot}
            disabled={saving || !userId}
            className="w-full mt-7 bg-green-600 hover:bg-green-700 disabled:opacity-50 p-4 rounded-lg font-black"
          >
            {saving ? "CREATING BOT..." : "CREATE CUSTOM BOT"}
          </button>
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <div className="flex flex-wrap justify-between gap-3 items-center mb-5">
            <h2 className="text-xl font-bold">My Custom Bots</h2>
            <span className="text-sm text-gray-400">
              {bots.length} saved configurations
            </span>
          </div>

          {bots.length === 0 ? (
            <p className="text-gray-400 text-sm">
              No custom bots created yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bots.map((bot) => (
                <div
                  key={bot.id}
                  className="bg-[#080d16] border border-gray-700 rounded-xl p-4"
                >
                  <div className="flex justify-between gap-3">
                    <h3 className="font-bold text-green-400">{bot.name}</h3>
                    <span className="text-xs text-gray-400">{bot.status}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mt-4 text-gray-300">
                    <p>Pair: <strong>{bot.pair}</strong></p>
                    <p>Strategy: <strong>{bot.strategy}</strong></p>
                    <p>Timeframe: <strong>{bot.timeframe}</strong></p>
                    <p>Risk: <strong>{bot.risk_percent}%</strong></p>
                    <p>Stop loss: <strong>{bot.stop_pips} pips</strong></p>
                    <p>Take profit: <strong>{bot.target_pips} pips</strong></p>
                  </div>

                  <button
                    onClick={() => deleteBot(bot.id)}
                    className="mt-5 bg-red-700 hover:bg-red-800 px-4 py-2 rounded-lg text-sm font-bold"
                  >
                    DELETE CONFIGURATION
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center text-gray-500 text-xs py-5">
          OIGO TRADING © 2026 · Custom Bot Builder
        </footer>

      </div>
    </main>
  );
}
