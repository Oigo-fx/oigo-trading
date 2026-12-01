
"use client";

import { useState } from "react";

const pairs = [
  { label: "EUR/USD", symbol: "FX:EURUSD" },
  { label: "GBP/USD", symbol: "FX:GBPUSD" },
  { label: "USD/JPY", symbol: "FX:USDJPY" },
  { label: "AUD/USD", symbol: "FX:AUDUSD" },
];

const timeframes = [
  { label: "1m", value: "1" },
  { label: "5m", value: "5" },
  { label: "15m", value: "15" },
  { label: "30m", value: "30" },
  { label: "1H", value: "60" },
  { label: "4H", value: "240" },
];

export default function TradingChart() {
  const [pair, setPair] = useState(pairs[0]);
  const [timeframe, setTimeframe] = useState("60");

  const chartUrl =
    `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(pair.symbol)}` +
    `&interval=${timeframe}` +
    "&hidesidetoolbar=0&symboledit=1&saveimage=1" +
    "&toolbarbg=1e293b&theme=dark&style=1" +
    "&timezone=Etc%2FUTC&withdateranges=1&hideideas=1";

  return (
    <section className="bg-gray-900 rounded-xl p-5 mb-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold">
            Interactive Trading Chart
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Live market chart powered by TradingView
          </p>
        </div>

        <select
          value={pair.symbol}
          onChange={(event) => {
            const selected = pairs.find(
              (item) => item.symbol === event.target.value
            );

            if (selected) setPair(selected);
          }}
          className="bg-gray-800 border border-gray-700 rounded-lg p-3 text-white"
        >
          {pairs.map((item) => (
            <option key={item.symbol} value={item.symbol}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {timeframes.map((item) => (
          <button
            key={item.value}
            onClick={() => setTimeframe(item.value)}
            className={`px-4 py-2 rounded-lg font-bold text-sm ${
              timeframe === item.value
                ? "bg-green-600 text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-gray-800">
        <iframe
          key={`${pair.symbol}-${timeframe}`}
          title={`${pair.label} Trading Chart`}
          src={chartUrl}
          className="w-full h-[500px] border-0"
          allowFullScreen
        />
      </div>

      <p className="text-xs text-gray-500 mt-3">
        Market data is provided by TradingView. Chart prices may differ
        from your broker's execution prices.
      </p>
    </section>
  );
}
