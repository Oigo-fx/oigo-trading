
"use client";

import { useState } from "react";

const signals = [
  {
    pair: "EUR/USD",
    direction: "BUY",
    entry: "1.08500",
    stopLoss: "1.08200",
    takeProfit: "1.09100",
    strength: "Strong",
    timeframe: "1H",
    reason: "Illustrative bullish trend setup",
  },
  {
    pair: "GBP/USD",
    direction: "SELL",
    entry: "1.27000",
    stopLoss: "1.27400",
    takeProfit: "1.26200",
    strength: "Medium",
    timeframe: "4H",
    reason: "Illustrative bearish trend setup",
  },
  {
    pair: "USD/JPY",
    direction: "BUY",
    entry: "150.500",
    stopLoss: "150.000",
    takeProfit: "151.500",
    strength: "Strong",
    timeframe: "1H",
    reason: "Illustrative bullish momentum setup",
  },
  {
    pair: "AUD/USD",
    direction: "SELL",
    entry: "0.65000",
    stopLoss: "0.65300",
    takeProfit: "0.64400",
    strength: "Medium",
    timeframe: "30M",
    reason: "Illustrative bearish momentum setup",
  },
];

export default function SignalsPage() {
  const [selectedPair, setSelectedPair] = useState("ALL");

  const visibleSignals =
    selectedPair === "ALL"
      ? signals
      : signals.filter((signal) => signal.pair === selectedPair);

  return (
    <main className="min-h-screen bg-[#080d16] text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        <header className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-green-400">
              OIGO TRADING
            </h1>
            <p className="text-gray-400">
              Professional Trading Signals Centre
            </p>
          </div>

          <a
            href="/"
            className="bg-gray-800 hover:bg-gray-700 rounded-lg px-5 py-3 font-bold"
          >
            BACK TO DASHBOARD
          </a>
        </header>

        <section className="rounded-xl border border-yellow-700 bg-yellow-950/30 p-4">
          <h2 className="font-bold text-yellow-400">
            DEMO SIGNALS ONLY
          </h2>
          <p className="text-sm text-gray-300 mt-1">
            These are illustrative sample setups, not live market
            signals or verified trading recommendations. Do not
            place real trades based on these examples.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Sample Signals</p>
            <h2 className="text-3xl font-black mt-2">4</h2>
          </div>

          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">BUY Examples</p>
            <h2 className="text-3xl font-black text-green-400 mt-2">
              2
            </h2>
          </div>

          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">SELL Examples</p>
            <h2 className="text-3xl font-black text-red-400 mt-2">
              2
            </h2>
          </div>
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <h2 className="text-xl font-bold">
              Trading Signals
            </h2>

            <select
              value={selectedPair}
              onChange={(e) => setSelectedPair(e.target.value)}
              className="bg-[#080d16] border border-gray-700 rounded-lg p-3"
            >
              <option value="ALL">All Pairs</option>
              <option value="EUR/USD">EUR/USD</option>
              <option value="GBP/USD">GBP/USD</option>
              <option value="USD/JPY">USD/JPY</option>
              <option value="AUD/USD">AUD/USD</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleSignals.map((signal) => (
              <article
                key={signal.pair}
                className="bg-[#080d16] border border-gray-800 rounded-xl p-5"
              >
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <h3 className="text-xl font-black">
                      {signal.pair}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      Timeframe: {signal.timeframe}
                    </p>
                  </div>

                  <span
                    className={`px-4 py-2 rounded-lg font-black ${
                      signal.direction === "BUY"
                        ? "bg-green-900/50 text-green-400"
                        : "bg-red-900/50 text-red-400"
                    }`}
                  >
                    {signal.direction}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Entry Price</p>
                    <p className="font-bold mt-1">{signal.entry}</p>
                  </div>

                  <div>
                    <p className="text-gray-500">Signal Strength</p>
                    <p className="font-bold text-blue-400 mt-1">
                      {signal.strength}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Stop Loss</p>
                    <p className="font-bold text-red-400 mt-1">
                      {signal.stopLoss}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Take Profit</p>
                    <p className="font-bold text-green-400 mt-1">
                      {signal.takeProfit}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-800 mt-5 pt-4">
                  <p className="text-gray-400 text-sm">
                    {signal.reason}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {visibleSignals.length === 0 && (
            <p className="text-gray-400">
              No sample signals available.
            </p>
          )}
        </section>

        <footer className="text-center text-gray-500 text-xs py-5">
          OIGO TRADING © 2026 | Educational demo signals
        </footer>

      </div>
    </main>
  );
}
