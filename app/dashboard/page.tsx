
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import LivePrice from "../liveprice";
import TradingChart from "../tradingchart";

type Trade = {
  id: string | number;
  pair: string;
  side: "BUY" | "SELL";
  amount: number;
  created_at: string;
};

type DemoAccount = {
  balance: number;
};

const PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD"];

export default function Home() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [balance, setBalance] = useState(10000);
  const [pair, setPair] = useState("EUR/USD");
  const [amount, setAmount] = useState("100");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [trading, setTrading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const refreshDashboard = useCallback(async (userId: string) => {
    const accountResult = await supabase
      .from("demo_accounts")
      .select("balance")
      .eq("user_id", userId)
      .maybeSingle();

    if (accountResult.error) throw accountResult.error;

    const account = accountResult.data as DemoAccount | null;
    setBalance(Number(account?.balance ?? 10000));

    const tradesResult = await supabase
      .from("demo_trades")
      .select("id, pair, side, amount, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);

    if (tradesResult.error) throw tradesResult.error;

    setTrades((tradesResult.data ?? []) as Trade[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        if (!data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setEmail(data.user.email ?? "");
        await refreshDashboard(data.user.id);
      } catch (error: unknown) {
        console.error("Dashboard loading error:", error);

        if (active) {
          const message =
            error instanceof Error ? error.message : String(error);

          setErrorMessage("Dashboard loading failed: " + message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase, refreshDashboard]);

  async function placeTrade(side: "BUY" | "SELL") {
    if (trading) return;

    setErrorMessage("");
    setSuccessMessage("");

    const tradeAmount = Number(amount);

    if (!Number.isFinite(tradeAmount) || tradeAmount <= 0) {
      setErrorMessage("Enter a valid trade amount.");
      return;
    }

    if (tradeAmount > 10000) {
      setErrorMessage("The maximum demo trade is $10,000.");
      return;
    }

    setTrading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase.rpc("place_demo_trade", {
        p_pair: pair,
        p_side: side,
        p_amount: tradeAmount,
      });

      if (error) throw error;

      const result = data as {
        success?: boolean;
        balance?: number;
        trade_id?: string | number;
      } | null;

      if (!result || result.success !== true) {
        throw new Error("The database did not confirm the demo trade.");
      }

      await refreshDashboard(authData.user.id);
      setSuccessMessage(`${side} demo trade placed successfully!`);
    } catch (error: unknown) {
      console.error("Demo trade failed:", error);

      const details =
        typeof error === "object" && error !== null
          ? [
              "message" in error ? String(error.message) : "",
              "details" in error ? String(error.details ?? "") : "",
              "hint" in error ? String(error.hint ?? "") : "",
              "code" in error ? "Code: " + String(error.code ?? "") : "",
            ].filter(Boolean).join(" | ")
          : String(error);

      setErrorMessage("DEMO TRADE FAILED: " + details);
    } finally {
      setTrading(false);
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorMessage("Logout failed: " + error.message);
      return;
    }

    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d16] text-white flex items-center justify-center">
        <p className="text-lg">Loading OIGO TRADING...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d16] text-white p-3 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-green-400">
              OIGO TRADING
            </h1>
            <p className="text-xs text-gray-400">
              Professional Trading Dashboard
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a href="/bot-builder" className="bg-pink-600 hover:bg-pink-700 px-3 py-2 rounded-lg text-sm font-bold">
              BOT BUILDER
            </a>
            <a href="/bots" className="bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-lg text-sm font-bold">
              BOT CENTRE
            </a>
            <a href="/risk" className="bg-orange-600 hover:bg-orange-700 px-3 py-2 rounded-lg text-sm font-bold">
              RISK MANAGEMENT
            </a>
            <a href="/copy-trading" className="bg-teal-600 hover:bg-teal-700 px-3 py-2 rounded-lg text-sm font-bold">
              COPY TRADING
            </a>
            <a href="/performance" className="bg-indigo-600 hover:bg-indigo-700 px-3 py-2 rounded-lg text-sm font-bold">
              PERFORMANCE
            </a>
            <a href="/notifications" className="bg-yellow-600 hover:bg-yellow-700 px-3 py-2 rounded-lg text-sm font-bold">
              NOTIFICATIONS
            </a>
            <a href="/signals" className="bg-green-600 hover:bg-green-700 px-3 py-2 rounded-lg text-sm font-bold">
              SIGNALS
            </a>
            <a href="/analysis" className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg text-sm font-bold">
              MARKET ANALYSIS
            </a>
            <span className="text-xs text-gray-400">{email}</span>
            <button onClick={logout} className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg text-sm font-bold">
              LOG OUT
            </button>
          </div>
        </header>

        <div className="rounded-xl border border-green-800 bg-green-950/40 p-4">
          <p className="text-green-400 font-bold">DEMO TRADING MODE</p>
          <p className="text-xs text-gray-300 mt-1">
            This account uses simulated trades and virtual funds. No real-money orders are being placed.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-500 bg-red-950/40 p-4">
            <p className="font-bold text-red-400">ERROR</p>
            <p className="text-sm text-red-200 break-words mt-2">{errorMessage}</p>
          </div>
        )}

        {successMessage && (
          <div className="rounded-xl border border-green-500 bg-green-950/40 p-4">
            <p className="text-green-400 font-bold">{successMessage}</p>
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#111a29] rounded-xl p-5 border border-gray-800">
            <p className="text-gray-400 text-sm">Demo Account Balance</p>
            <h2 className="text-3xl font-black text-green-400 mt-2">
              ${balance.toFixed(2)}
            </h2>
          </div>

          <div className="bg-[#111a29] rounded-xl p-5 border border-gray-800">
            <p className="text-gray-400 text-sm">Total Demo Trades</p>
            <h2 className="text-3xl font-black mt-2">{trades.length}</h2>
          </div>

          <div className="bg-[#111a29] rounded-xl p-5 border border-gray-800">
            <p className="text-gray-400 text-sm">Trading Platform</p>
            <h2 className="text-xl font-bold text-blue-400 mt-2">OIGO DEMO</h2>
          </div>
        </section>

        <section className="bg-[#111a29] rounded-xl p-4 border border-gray-800">
          <h2 className="text-lg font-bold mb-4">Live Market Price</h2>
          <LivePrice />
        </section>

        <section className="bg-[#111a29] rounded-xl p-4 border border-gray-800">
          <h2 className="text-lg font-bold mb-4">Live Trading Chart</h2>
          <TradingChart />
        </section>

        <section className="bg-[#111a29] rounded-xl p-5 border border-gray-800">
          <h2 className="text-xl font-bold mb-4">Manual Demo Trading</h2>

          <label className="block text-sm text-gray-400 mb-2">Trading Pair</label>
          <select
            value={pair}
            onChange={(event) => setPair(event.target.value)}
            className="w-full bg-[#080d16] border border-gray-700 rounded-lg p-4 mb-4 text-white"
          >
            {PAIRS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label className="block text-sm text-gray-400 mb-2">Trade Amount (USD)</label>
          <input
            type="number"
            min="0.01"
            max="10000"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="w-full bg-[#080d16] border border-gray-700 rounded-lg p-4 mb-5 text-white"
          />

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => placeTrade("BUY")}
              disabled={trading}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-lg p-4 font-black"
            >
              {trading ? "PLEASE WAIT..." : "BUY"}
            </button>
            <button
              onClick={() => placeTrade("SELL")}
              disabled={trading}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg p-4 font-black"
            >
              {trading ? "PLEASE WAIT..." : "SELL"}
            </button>
          </div>
        </section>

        <section className="bg-[#111a29] rounded-xl p-5 border border-gray-800">
          <h2 className="text-xl font-bold mb-4">Trade History</h2>

          {trades.length === 0 ? (
            <p className="text-gray-400 text-sm">No demo trades yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="p-3">Pair</th>
                    <th className="p-3">Direction</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((trade) => (
                    <tr key={trade.id} className="border-b border-gray-800">
                      <td className="p-3">{trade.pair}</td>
                      <td className={`p-3 font-bold ${trade.side === "BUY" ? "text-green-400" : "text-red-400"}`}>
                        {trade.side}
                      </td>
                      <td className="p-3">${Number(trade.amount).toFixed(2)}</td>
                      <td className="p-3 text-gray-400">
                        {new Date(trade.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          <a href="/bot-builder" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-pink-800">
            <h2 className="font-bold text-lg text-pink-400">BOT BUILDER</h2>
            <p className="text-gray-400 text-sm mt-2">Design and save your own demo bot configurations.</p>
            <p className="text-pink-400 font-bold text-sm mt-4">BUILD A BOT →</p>
          </a>

          <a href="/bots" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-purple-800">
            <h2 className="font-bold text-lg text-purple-400">BOT CENTRE</h2>
            <p className="text-gray-400 text-sm mt-2">Create, start, pause and manage your demo trading bots.</p>
            <p className="text-purple-400 font-bold text-sm mt-4">OPEN BOT CENTRE →</p>
          </a>

          <a href="/risk" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-orange-800">
            <h2 className="font-bold text-lg text-orange-400">RISK MANAGEMENT</h2>
            <p className="text-gray-400 text-sm mt-2">Manage daily loss limits, drawdown settings and position limits.</p>
            <p className="text-orange-400 font-bold text-sm mt-4">MANAGE RISK →</p>
          </a>

          <a href="/copy-trading" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-teal-800">
            <h2 className="font-bold text-lg text-teal-400">COPY TRADING</h2>
            <p className="text-gray-400 text-sm mt-2">Choose and manage your demo strategy-following settings.</p>
            <p className="text-teal-400 font-bold text-sm mt-4">OPEN COPY TRADING →</p>
          </a>

          <a href="/performance" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-indigo-800">
            <h2 className="font-bold text-lg text-indigo-400">PERFORMANCE CENTRE</h2>
            <p className="text-gray-400 text-sm mt-2">Monitor bot activity, wins, losses, closed trades and demo profit.</p>
            <p className="text-indigo-400 font-bold text-sm mt-4">VIEW PERFORMANCE →</p>
          </a>

          <a href="/notifications" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-yellow-800">
            <h2 className="font-bold text-lg text-yellow-400">NOTIFICATIONS CENTRE</h2>
            <p className="text-gray-400 text-sm mt-2">View bot alerts, risk warnings and account activity notifications.</p>
            <p className="text-yellow-400 font-bold text-sm mt-4">VIEW NOTIFICATIONS →</p>
          </a>

          <a href="/signals" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-green-800">
            <h2 className="font-bold text-lg text-green-400">TRADING SIGNALS</h2>
            <p className="text-gray-400 text-sm mt-2">View BUY and SELL signal examples, entry prices, stop loss and take profit levels.</p>
            <p className="text-green-400 font-bold text-sm mt-4">OPEN SIGNALS CENTRE →</p>
          </a>

          <a href="/analysis" className="block bg-[#111a29] hover:bg-[#172337] rounded-xl p-5 border border-blue-800">
            <h2 className="font-bold text-lg text-blue-400">MARKET ANALYSIS</h2>
            <p className="text-gray-400 text-sm mt-2">Review market direction, support and resistance, entry levels and targets.</p>
            <p className="text-blue-400 font-bold text-sm mt-4">OPEN MARKET ANALYSIS →</p>
          </a>
        </section>

        <footer className="text-center text-xs text-gray-500 py-4">
          OIGO TRADING © 2026 | Demo trading only
        </footer>
      </div>
    </main>
  );
}
