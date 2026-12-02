
"use client";

import { useState } from "react";

export default function AnalysisPage() {
  const [pair, setPair] = useState("EUR/USD");
  const [timeframe, setTimeframe] = useState("1H");
  const [price, setPrice] = useState("");
  const [support, setSupport] = useState("");
  const [resistance, setResistance] = useState("");
  const [result, setResult] = useState<null | {
    trend: string;
    signal: string;
    target: number;
    stop: number;
    ratio: string;
    explanation: string;
  }>(null);
  const [error, setError] = useState("");

  function analyzeMarket() {
    setError("");
    setResult(null);

    const p = Number(price);
    const s = Number(support);
    const r = Number(resistance);

    if (
      !price || !support || !resistance ||
      !Number.isFinite(p) ||
      !Number.isFinite(s) ||
      !Number.isFinite(r) ||
      s <= 0 || p <= s || r <= p
    ) {
      setError(
        "Enter valid prices: Support must be below current price, and resistance must be above it."
      );
      return;
    }

    const bullish = p > (s + r) / 2;
    const stop = bullish ? s : r;
    const target = bullish ? r : s;
    const risk = Math.abs(p - stop);
    const reward = Math.abs(target - p);

    setResult({
      trend: bullish ? "BULLISH" : "BEARISH",
      signal: bullish ? "BUY BIAS" : "SELL BIAS",
      target,
      stop,
      ratio: (reward / risk).toFixed(2),
      explanation: bullish
        ? "Price is above the range midpoint, suggesting bullish pressure. Wait for additional confirmation."
        : "Price is below the range midpoint, suggesting bearish pressure. Wait for additional confirmation."
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-5 md:p-10">
      <div className="max-w-5xl mx-auto">

        <a href="/" className="text-emerald-400 font-semibold">
          ← Back to Dashboard
        </a>

        <header className="mt-8 mb-8">
          <p className="text-emerald-400 font-bold tracking-widest">
            OIGO TRADING
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            AI Market Analysis
          </h1>
          <p className="text-slate-400 mt-2">
            Forex market analysis and trading setup assistant.
          </p>
        </header>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-6">
            Market Information
          </h2>

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Currency Pair
              </label>
              <select
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
              >
                <option>EUR/USD</option>
                <option>GBP/USD</option>
                <option>USD/JPY</option>
                <option>AUD/USD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Timeframe
              </label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
              >
                <option>5M</option>
                <option>15M</option>
                <option>30M</option>
                <option>1H</option>
                <option>4H</option>
                <option>1D</option>
              </select>
            </div>

            {[
              {
                label: "Current Market Price",
                value: price,
                set: setPrice,
                placeholder: "1.08500"
              },
              {
                label: "Support Price",
                value: support,
                set: setSupport,
                placeholder: "1.08000"
              },
              {
                label: "Resistance Price",
                value: resistance,
                set: setResistance,
                placeholder: "1.09000"
              }
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-sm text-slate-400 mb-2">
                  {field.label}
                </label>
                <input
                  type="number"
                  step="any"
                  value={field.value}
                  onChange={(e) => field.set(e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                />
              </div>
            ))}
          </div>

          {error && (
            <p className="text-red-400 mt-4">{error}</p>
          )}

          <button
            onClick={analyzeMarket}
            className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 rounded-xl p-4 font-bold"
          >
            ANALYZE MARKET
          </button>
        </section>

        {result && (
          <section className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <p className="text-emerald-400 font-bold">
              ANALYSIS RESULTS
            </p>

            <h2 className="text-2xl font-bold mt-3">
              {pair} · {timeframe}
            </h2>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Market Trend</p>
                <p className={`text-xl font-bold mt-2 ${
                  result.trend === "BULLISH"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}>
                  {result.trend}
                </p>
              </div>

              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Trading Bias</p>
                <p className="text-xl font-bold mt-2">
                  {result.signal}
                </p>
              </div>

              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Potential Target</p>
                <p className="text-emerald-400 text-xl font-bold mt-2">
                  {result.target}
                </p>
              </div>

              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Stop Level</p>
                <p className="text-red-400 text-xl font-bold mt-2">
                  {result.stop}
                </p>
              </div>

              <div className="bg-slate-800 rounded-xl p-4 col-span-2">
                <p className="text-slate-400 text-sm">
                  Potential Reward / Risk
                </p>
                <p className="text-2xl font-bold mt-2">
                  1 : {result.ratio}
                </p>
              </div>
            </div>

            <p className="text-slate-300 mt-5">
              {result.explanation}
            </p>
          </section>
        )}

        <p className="text-xs text-slate-500 mt-6">
          Educational tool using manually entered prices and a basic
          support/resistance rule. It is not a live AI prediction or
          guaranteed trading recommendation.
        </p>
      </div>
    </main>
  );
}
