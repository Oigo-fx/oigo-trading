
"use client";

import { useEffect, useState } from "react";

export default function LivePrice() {
  const [price, setPrice] = useState("Connecting...");
  const [status, setStatus] = useState("Connecting to Deriv...");
  const [symbol, setSymbol] = useState("");

  useEffect(() => {
    const socket = new WebSocket(
      "wss://api.derivws.com/trading/v1/options/ws/public"
    );

    socket.onopen = () => {
      setStatus("Connected. Finding EUR/USD...");
      socket.send(JSON.stringify({ active_symbols: "brief" }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.error) {
        setStatus(data.error.message);
        return;
      }

      if (data.msg_type === "active_symbols") {
        const market = data.active_symbols?.find(
          (item: {
            underlying_symbol: string;
            underlying_symbol_name: string;
          }) => {
            const code = item.underlying_symbol?.toLowerCase() || "";
            const name = item.underlying_symbol_name?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";

            return code === "frxeurusd" || name === "eurusd";
          }
        );

        if (market) {
          setSymbol(market.underlying_symbol);
          setStatus("EUR/USD found. Loading price...");

          socket.send(
            JSON.stringify({
              ticks: market.underlying_symbol,
              subscribe: 1
            })
          );
        } else {
          setStatus("EUR/USD not found in Deriv markets");
        }
      }

      if (data.msg_type === "tick" && data.tick?.quote !== undefined) {
        setPrice(Number(data.tick.quote).toFixed(5));
        setStatus("Live market data connected");
      }
    };

    socket.onerror = () => setStatus("Connection error");
    socket.onclose = (event) => {
  setStatus(
    `Disconnected. Code: ${event.code}. Reason: ${event.reason || "Not provided"}`
  );
};

    return () => socket.close();
  }, []);

  return (
    <div className="rounded-xl border border-gray-700 bg-gray-900 p-5 text-white">
      <p className="text-sm text-gray-400">EUR/USD LIVE PRICE</p>
      <h2 className="my-3 text-3xl font-bold">{price}</h2>
      <p className="text-sm text-green-400">{status}</p>
      {symbol && (
        <p className="mt-1 text-xs text-gray-500">
          Market: {symbol}
        </p>
      )}
    </div>
  );
}
