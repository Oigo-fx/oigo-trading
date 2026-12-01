
"use client";

import { useEffect, useState } from "react";
import { createClient } from "./lib/supabase/client";
import LivePrice from "./liveprice";

type Trade = {
  id: number;
  pair: string;
  side: "BUY" | "SELL";
  amount: number;
  created_at: string;
};

const DEFAULT_BALANCE = 10000;

export default function Home() {
  const [email, setEmail] = useState("");
  const [balance, setBalance] = useState(DEFAULT_BALANCE);
  const [tradeAmount, setTradeAmount] = useState(100);
  const [pair, setPair] = useState("EUR/USD");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [derivConnected, setDerivConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [trading, setTrading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadDashboard() {
      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (userError || !userData.user) {
          window.location.href = "/login";
          return;
        }

        if (!active) return;

        setEmail(userData.user.email || "");

        const { data: account, error: accountError } =
          await supabase
            .from("demo_accounts")
            .select("balance")
            .eq("user_id", userData.user.id)
            .maybeSingle();

        if (accountError) throw accountError;

        const { data: history, error: historyError } =
          await supabase
            .from("demo_trades")
            .select("id, pair, side, amount, created_at")
            .eq("user_id", userData.user.id)
            .order("created_at", { ascending: false });

        if (historyError) throw historyError;

        if (!active) return;

        setBalance(
          account ? Number(account.balance) : DEFAULT_BALANCE
        );

        setTrades((history || []) as Trade[]);
      } catch (error) {
        console.error("Dashboard loading error:", error);
        alert("Could not load your demo account. Please refresh.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    const params = new URLSearchParams(window.location.search);

    if (params.get("deriv_connected") === "true") {
      setDerivConnected(true);
      window.history.replaceState({}, "", "/");
    }

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  async function handleDemoTrade(side: "BUY" | "SELL") {
    if (trading) return;

    if (
      !Number.isFinite(tradeAmount) ||
      tradeAmount <= 0 ||
      tradeAmount > 10000 ||
      Math.round(tradeAmount * 100) !== tradeAmount * 100
    ) {
      alert("Enter a valid amount between $0.01 and $10,000.");
      return;
    }

    if (tradeAmount > balance) {
      alert("Insufficient demo balance.");
      return;
    }

    setTrading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.rpc(
        "place_demo_trade",
        {
          p_pair: pair,
          p_side: side,
          p_amount: tradeAmount,
        }
      );

      if (error) throw error;

      const result = data as {
        success: boolean;
        balance: number;
        trade_id: number;
      };

      if (!result?.success) {
        throw new Error("Trade was not confirmed.");
      }

      setBalance(Number(result.balance));

      const { data: history, error: historyError } =
        await supabase
          .from("demo_trades")
          .select("id, pair, side, amount, created_at")
          .order("created_at", { ascending: false });

      if (historyError) throw historyError;

      setTrades((history || []) as Trade[]);

      alert("Demo trade saved successfully!");
    } catch (error) {
      console.error("Demo trade error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Could not place demo trade."
      );
    } finally {
      setTrading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-500">
              OIGO TRADING
            </h1>
            <p className="text-gray-400">
              Professional Trading Dashboard
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {email}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="/api/deriv"
              className="bg-blue-600 hover:bg-blue-700 rounded-lg px-4 py-2 font-bold text-white"
            >
              Connect Deriv
            </a>

            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 rounded-lg px-4 py-2 font-bold"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="bg-yellow-900/30 border border-yellow-600 rounded-xl p-3 mb-6 text-yellow-300 text-sm">
          DEMO MODE ONLY — Orders below are simulated and do not reach Deriv.
        </div>

        {derivConnected && (
          <div className="bg-green-900/30 border border-green-600 rounded-xl p-3 mb-6 text-green-300">
            Deriv authorization completed. Account verification is still required.
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-900 rounded-xl p-5">
            <p className="text-gray-400">Demo Account Balance</p>
            <h2 className="text-3xl font-bold text-green-400 mt-2">
              {loading ? "Loading..." : `$${balance.toFixed(2)}`}
            </h2>
          </div>

          <div className="bg-gray-900 rounded-xl p-5">
            <p className="text-gray-400">Trading Platform</p>
            <h2 className="text-2xl font-bold mt-2">
              Deriv + MT5
            </h2>
          </div>

          <div className="bg-gray-900 rounded-xl p-5">
            <p className="text-gray-400">Account Status</p>
            <h2 className="text-2xl font-bold text-green-400 mt-2">
              Demo Active
            </h2>
          </div>
        </section>

        <section className="bg-gray-900 rounded-xl p-5 mb-8">
          <h2 className="text-xl font-bold mb-4">
            Live Market Price
          </h2>
          <LivePrice />
        </section>

        <section className="bg-gray-900 rounded-xl p-5 mb-8">
          <h2 className="text-xl font-bold mb-4">
            Live Trading Chart
          </h2>

          <div className="w-full overflow-hidden rounded-lg">
            <iframe
              title="EUR/USD TradingView Chart"
              src="https://s.tradingview.com/widgetembed/?frameElementId=tradingview_chart&symbol=FX%3AEURUSD&interval=60&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=1e293b&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1"
              className="w-full h-[450px] border-0"
              allowFullScreen
            />
          </div>
        </section>

        <section className="bg-gray-900 rounded-xl p-5 mb-8">
          <h2 className="text-xl font-bold mb-4">
            Manual Demo Trading
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Select Trading Pair
              </label>

              <select
                value={pair}
                onChange={(event) => setPair(event.target.value)}
                className="w-full bg-gray-800 rounded-lg p-3"
              >
                <option value="EUR/USD">EUR/USD</option>
                <option value="GBP/USD">GBP/USD</option>
                <option value="USD/JPY">USD/JPY</option>
                <option value="AUD/USD">AUD/USD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Trade Amount ($)
              </label>

              <input
                type="number"
                min="0.01"
                max="10000"
                step="0.01"
                value={tradeAmount}
                onChange={(event) =>
                  setTradeAmount(Number(event.target.value))
                }
                className="w-full bg-gray-800 rounded-lg p-3"
              />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => handleDemoTrade("BUY")}
              disabled={loading || trading}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-lg p-4 flex-1 font-bold"
            >
              {trading ? "PLEASE WAIT..." : "BUY"}
            </button>

            <button
              onClick={() => handleDemoTrade("SELL")}
              disabled={loading || trading}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg p-4 flex-1 font-bold"
            >
              {trading ? "PLEASE WAIT..." : "SELL"}
            </button>
          </div>
        </section>

        <section className="bg-gray-900 rounded-xl p-5 mb-8">
          <h2 className="text-xl font-bold mb-4">
            Trade History
          </h2>

          {loading ? (
            <p className="text-gray-400">Loading trade history...</p>
          ) : trades.length === 0 ? (
            <p className="text-gray-400">
              No demo trades yet.
            </p>
          ) : (
            <div className="space-y-3">
              {trades.map((trade) => (
                <div
                  key={trade.id}
                  className="bg-gray-800 rounded-lg p-4 flex flex-wrap justify-between gap-2"
                >
                  <div>
                    <p className="font-bold">
                      {trade.side} {trade.pair}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(trade.created_at).toLocaleString()}
                    </p>
                  </div>

                  <p className="font-bold">
                    ${Number(trade.amount).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-900 rounded-xl p-5">
            <h2 className="text-xl font-bold mb-3">
              Trading Signals
            </h2>
            <p className="text-green-400">
              DEMO BUY signal
            </p>
            <p className="text-gray-400 text-sm mt-2">
              Example signal for demonstration only.
            </p>
          </div>

          <div className="bg-gray-900 rounded-xl p-5">
            <h2 className="text-xl font-bold mb-3">
              AI Market Analysis
            </h2>
            <p className="text-gray-400">
              AI market analysis module is coming next.
            </p>
          </div>
        </section>

        <footer className="text-center text-gray-500 text-sm mt-10">
          OIGO TRADING © 2026 — Demo trading environment
        </footer>

      </div>
    </main>
  );
}
