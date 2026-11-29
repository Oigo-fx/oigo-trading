
"use client";

import { useState } from "react";

export default function Home() {
  const [pair, setPair] = useState("EUR/USD");
  const [balance] = useState(10000);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold text-emerald-400">
          OIGO TRADING
        </h1>
        <span className="text-sm text-green-400">
          ● Demo Dashboard
        </span>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900 p-6 rounded-xl">
          <p className="text-slate-400">Account Balance</p>
          <h2 className="text-3xl font-bold">
            ${balance.toLocaleString()}
          </h2>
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
        <div className="h-64 flex items-center justify-center
          border border-slate-700 rounded-xl">
          <p className="text-slate-400">
            Market chart coming soon
          </p>
        </div>

        <div className="flex gap-4 mt-6">
          <button className="bg-green-600 hover:bg-green-700
            rounded-lg p-4 flex-1 font-bold">
            BUY
          </button>

          <button className="bg-red-600 hover:bg-red-700
            rounded-lg p-4 flex-1 font-bold">
            SELL
          </button>
        </div>
      </section>

      <footer className="text-center text-slate-500 mt-10">
        Oigo Trading © 2026
      </footer>
    </main>
  );
}
