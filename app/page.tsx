
"use client";

import { useEffect, useState } from "react";
import { createClient } from "./lib/supabase/client";
import LivePrice from "./liveprice";

export default function Home() {
  const [pair, setPair] = useState("EUR/USD");
  const [balance] = useState(10000);
  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function checkUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        window.location.href = "/login";
        return;
      }

      setEmail(data.user.email ?? "");
      setChecking(false);
    }

    checkUser();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
      return;
    }

    window.location.href = "/login";
  }

  if (checking) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Checking your account...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <LivePrice />

      <header className="flex flex-wrap justify-between items-center gap-4 mb-10">
        <h1 className="text-3xl font-bold text-emerald-400">
          OIGO TRADING
        </h1>

        <div className="flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs text-slate-400">Logged in as</p>
            <p className="text-sm text-white">{email}</p>
          </div>

<a
  href="/api/deriv"
  className="bg-blue-600 hover:bg-blue-700 rounded-lg px-4 py-2 font-bold text-white"
>
  Connect Deriv
</a>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="bg-red-600 hover:bg-red-700 rounded-lg px-4 py-2 font-bold disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          <span className="text-sm text-green-400">
            ● Demo Dashboard
          </span>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900 p-6 rounded-xl">
          <p className="text-slate-400">Account Balance</p>
          <h2 className="text-3xl font-bold">
            ${balance.toLocaleString()}
          </h2>
          <p className="text-xs text-yellow-400 mt-2">
            Demo balance only
          </p>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <p className="text-slate-400">Trading Pair</p>
          <select
            value={pair}
            onChange={(e) => setPair(e.target.value)}
            className="bg-slate-800 p-3 mt-3 rounded-lg"
          >
            <option>EUR/USD</option>
            <option>GBP/USD</option>
            <option>USD/JPY</option>
            <option>EUR/GBP</option>
          </select>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <p className="text-slate-400">Platform</p>
          <h2 className="text-xl text-emerald-400">
            Oigo FX Terminal
          </h2>
        </div>
      </section>

      <section className="bg-slate-900 rounded-xl p-6 mt-8">
        <h2 className="text-2xl font-bold mb-4">
          {pair} Market
        </h2>

        <div className="h-64 flex items-center justify-center border border-slate-700 rounded-xl">
          <iframe
  src={`https://s.tradingview.com/widgetembed/?symbol=FX%3A${pair.replace("/", "")}&interval=60&theme=dark&style=1`}
  className="w-full h-full rounded-xl"
  title={`${pair} Live Trading Chart`}
  allowFullScreen
/>
        </div>

        <div className="flex gap-4 mt-6">
          <button className="bg-green-600 hover:bg-green-700 rounded-lg p-4 flex-1 font-bold">
            BUY
          </button>

          <button className="bg-red-600 hover:bg-red-700 rounded-lg p-4 flex-1 font-bold">
            SELL
          </button>
        </div>
        <p className="text-xs text-yellow-400 mt-3">
          Demo interface only. BUY and SELL do not place real trades.
        </p>
      </section>

      <section className="bg-slate-900 rounded-xl p-6 mt-8">
        <h2 className="text-2xl font-bold mb-5">
          OIGO Trading Signals
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800 p-5 rounded-xl">
            <p className="text-slate-400">Market</p>
            <h3 className="text-xl font-bold mt-2">EUR/USD</h3>
          </div>

          <div className="bg-slate-800 p-5 rounded-xl">
            <p className="text-slate-400">Signal</p>
            <h3 className="text-xl font-bold text-emerald-400 mt-2">
              DEMO BUY
            </h3>
          </div>

          <div className="bg-slate-800 p-5 rounded-xl">
            <p className="text-slate-400">Status</p>
            <h3 className="text-xl font-bold text-yellow-400 mt-2">
              Waiting
            </h3>
          </div>
        </div>

        <p className="text-sm text-slate-500 mt-4">
          Demonstration signal only. Not a live trading recommendation.
        </p>
      </section>

      <section className="bg-slate-900 rounded-xl p-6 mt-8">
        <h2 className="text-2xl font-bold mb-5">
          OIGO AI Market Analysis
        </h2>

        <div className="bg-slate-800 rounded-xl p-5">
          <p className="text-slate-400">Selected Market</p>

          <h3 className="text-xl font-bold mt-2">{pair}</h3>

          <div className="flex justify-between items-center mt-6">
            <span className="text-slate-400">Market Direction</span>
            <span className="text-yellow-400 font-bold">
              ANALYSIS PENDING
            </span>
          </div>

          <div className="mt-5 border-t border-slate-700 pt-4">
            <p className="text-slate-400 text-sm">AI Insights</p>
            <p className="mt-2 text-white">
              Market analysis will appear here once the AI analysis engine is connected.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-4">
          Analysis is not yet connected to live AI services.
        </p>
      </section>

      <footer className="text-center text-slate-500 mt-10">
        Oigo Trading © 2026
      </footer>
    </main>
  );
}
