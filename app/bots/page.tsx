
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "../lib/supabase/client";

type BotStatus = "STOPPED" | "RUNNING" | "PAUSED";
type NotificationType = "INFO" | "SUCCESS" | "WARNING" | "ERROR";

type Strategy =
  | "Trend Following"
  | "Moving Average Crossover"
  | "RSI"
  | "Breakout";

type Bot = {
  id: string;
  name: string;
  pair: string;
  strategy: Strategy;
  risk_percent: number;
  status: BotStatus;
  timeframe: string;
  stop_pips: number;
  target_pips: number;
  wins: number;
  losses: number;
  profit: number;
};

type Trade = {
  id: string;
  bot_id: string;
  bot_name: string;
  pair: string;
  side: "BUY" | "SELL";
  entry_price: number;
  exit_price: number | null;
  pnl: number;
  status: string;
  opened_at: string;
  closed_at: string | null;
};

type RiskSettings = {
  daily_loss_limit: number;
  max_drawdown_percent: number;
  max_open_positions: number;
  protection_enabled: boolean;
};

const DEFAULT_RISK: RiskSettings = {
  daily_loss_limit: 100,
  max_drawdown_percent: 10,
  max_open_positions: 5,
  protection_enabled: true,
};

const PAIRS = [
  { name: "EUR/USD", symbol: "frxEURUSD" },
  { name: "GBP/USD", symbol: "frxGBPUSD" },
  { name: "USD/JPY", symbol: "frxUSDJPY" },
  { name: "AUD/USD", symbol: "frxAUDUSD" },
];

function makeBot(): Bot {
  return {
    id: crypto.randomUUID(),
    name: "My First Bot",
    pair: "EUR/USD",
    strategy: "Trend Following",
    risk_percent: 1,
    status: "STOPPED",
    timeframe: "1m",
    stop_pips: 20,
    target_pips: 40,
    wins: 0,
    losses: 0,
    profit: 0,
  };
}

export default function BotsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [userId, setUserId] = useState("");
  const [bots, setBots] = useState<Bot[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [risk, setRisk] = useState<RiskSettings>(DEFAULT_RISK);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [newName, setNewName] = useState("New Trading Bot");
  const [newPair, setNewPair] = useState("EUR/USD");
  const [newStrategy, setNewStrategy] =
    useState<Strategy>("Trend Following");
  const [newRisk, setNewRisk] = useState(1);
  const [saving, setSaving] = useState(false);

  const pricesRef = useRef<Record<string, number>>({});
  const historyRef = useRef<Record<string, number[]>>({});
  const processingRef = useRef(false);
  const riskAlertSentRef = useRef(false);

  // Save a notification without interrupting bot operations.
  const sendNotification = useCallback(
    async (
      title: string,
      notificationMessage: string,
      type: NotificationType = "INFO"
    ) => {
      if (!userId) return;

      const { error } = await supabase.from("notifications").insert({
        user_id: userId,
        title,
        message: notificationMessage,
        type,
      });

      if (error) {
        console.error("Could not save notification:", error.message);
      }
    },
    [supabase, userId]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage("");

    const { data: auth, error: authError } =
      await supabase.auth.getUser();

    if (authError || !auth.user) {
      window.location.href = "/login";
      return;
    }

    const currentUserId = auth.user.id;
    setUserId(currentUserId);

    const [botResult, tradeResult, riskResult] = await Promise.all([
      supabase
        .from("bot_configs")
        .select("*")
        .eq("user_id", currentUserId)
        .order("created_at", { ascending: true }),

      supabase
        .from("bot_trades")
        .select("*")
        .eq("user_id", currentUserId)
        .order("opened_at", { ascending: false }),

      supabase
        .from("risk_settings")
        .select("*")
        .eq("user_id", currentUserId)
        .maybeSingle(),
    ]);

    if (botResult.error) {
      setMessage("Could not load bots: " + botResult.error.message);
      setLoading(false);
      return;
    }

    if (tradeResult.error) {
      setMessage("Could not load trade history: " + tradeResult.error.message);
      setLoading(false);
      return;
    }

    if (riskResult.error) {
      setMessage("Could not load risk settings: " + riskResult.error.message);
    }

    if (riskResult.data) {
      setRisk({
        daily_loss_limit: Number(riskResult.data.daily_loss_limit),
        max_drawdown_percent: Number(riskResult.data.max_drawdown_percent),
        max_open_positions: Number(riskResult.data.max_open_positions),
        protection_enabled: Boolean(riskResult.data.protection_enabled),
      });
    }

    const loadedBots: Bot[] = (botResult.data || []).map((b: any) => ({
      ...b,
      status: "STOPPED",
      risk_percent: Number(b.risk_percent ?? 1),
      stop_pips: Number(b.stop_pips ?? 20),
      target_pips: Number(b.target_pips ?? 40),
      wins: Number(b.wins ?? 0),
      losses: Number(b.losses ?? 0),
      profit: Number(b.profit ?? 0),
    }));

    setBots(loadedBots);

    setTrades(
      (tradeResult.data || []).map((t: any) => ({
        ...t,
        entry_price: Number(t.entry_price),
        exit_price: t.exit_price === null ? null : Number(t.exit_price),
        pnl: Number(t.pnl ?? 0),
      }))
    );

    if (loadedBots.length === 0) {
      const bot = makeBot();

      const { error } = await supabase.from("bot_configs").insert({
        ...bot,
        user_id: currentUserId,
      });

      if (!error) {
        setBots([bot]);
      } else {
        setMessage("Could not create your first bot: " + error.message);
      }
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const saveBot = async (bot: Bot) => {
    if (!userId) return;

    const { error } = await supabase.from("bot_configs").upsert(
      {
        ...bot,
        user_id: userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      setMessage("Could not save bot: " + error.message);
    }
  };

  const updateBot = (id: string, changes: Partial<Bot>) => {
    setBots((current) => {
      const updated = current.map((bot) =>
        bot.id === id ? { ...bot, ...changes } : bot
      );

      const changedBot = updated.find((bot) => bot.id === id);
      if (changedBot) void saveBot(changedBot);

      return updated;
    });
  };

  const createBot = async () => {
    if (!newName.trim()) {
      setMessage("Please enter a bot name.");
      return;
    }

    setSaving(true);

    const bot: Bot = {
      ...makeBot(),
      name: newName.trim(),
      pair: newPair,
      strategy: newStrategy,
      risk_percent: newRisk,
    };

    const { error } = await supabase.from("bot_configs").insert({
      ...bot,
      user_id: userId,
    });

    if (error) {
      setMessage("Could not create bot: " + error.message);
    } else {
      setBots((current) => [...current, bot]);
      setNewName("New Trading Bot");
      setMessage("Bot created successfully.");

      void sendNotification(
        "New bot created",
        `${bot.name} was created for ${bot.pair} using ${bot.strategy}.`,
        "SUCCESS"
      );
    }

    setSaving(false);
  };

  const openTrades = trades.filter((trade) => trade.status === "OPEN");

  const todayClosedProfit = () => {
    const today = new Date().toLocaleDateString();

    return trades
      .filter(
        (trade) =>
          trade.status === "CLOSED" &&
          trade.closed_at &&
          new Date(trade.closed_at).toLocaleDateString() === today
      )
      .reduce((sum, trade) => sum + trade.pnl, 0);
  };

  const checkProtection = () => {
    if (!risk.protection_enabled) return "";

    if (openTrades.length >= risk.max_open_positions) {
      return "Risk protection: maximum open positions reached.";
    }

    if (todayClosedProfit() <= -Math.abs(risk.daily_loss_limit)) {
      return "Risk protection: daily loss limit reached.";
    }

    return "";
  };

  const stopEveryBot = async (
    reason: string,
    notificationTitle = "Bots stopped",
    notificationType: NotificationType = "WARNING"
  ) => {
    setBots((current) =>
      current.map((bot) => ({ ...bot, status: "STOPPED" }))
    );

    if (userId) {
      const { error } = await supabase
        .from("bot_configs")
        .update({ status: "STOPPED" })
        .eq("user_id", userId);

      if (error) {
        setMessage("Could not save stopped status: " + error.message);
        return;
      }
    }

    setMessage(reason);

    void sendNotification(
      notificationTitle,
      reason,
      notificationType
    );
  };

  const openDemoTrade = async (
    bot: Bot,
    side: "BUY" | "SELL",
    price: number
  ) => {
    if (processingRef.current) return;

    const warning = checkProtection();

    if (warning) {
      if (!riskAlertSentRef.current) {
        riskAlertSentRef.current = true;
        await stopEveryBot(
          warning,
          "Risk protection activated",
          "WARNING"
        );
      }
      return;
    }

    processingRef.current = true;

    const trade: Trade = {
      id: crypto.randomUUID(),
      bot_id: bot.id,
      bot_name: bot.name,
      pair: bot.pair,
      side,
      entry_price: price,
      exit_price: null,
      pnl: 0,
      status: "OPEN",
      opened_at: new Date().toISOString(),
      closed_at: null,
    };

    const { error } = await supabase.from("bot_trades").insert({
      ...trade,
      user_id: userId,
      risk_percent: bot.risk_percent,
      stop_price: null,
      target_price: null,
      risk_amount: 0,
    });

    if (error) {
      setMessage("Could not save demo trade: " + error.message);
    } else {
      setTrades((current) => [trade, ...current]);
      setMessage(`Demo ${side} position opened for ${bot.name}.`);

      void sendNotification(
        "Demo position opened",
        `${bot.name} opened a ${side} demo position on ${bot.pair} at ${price}.`,
        "SUCCESS"
      );
    }

    processingRef.current = false;
  };

  const closeDemoTrade = async (trade: Trade) => {
    const exitPrice = prices[trade.pair];

    if (!exitPrice) {
      setMessage("Waiting for a live price before closing.");
      return;
    }

    const difference =
      trade.side === "BUY"
        ? exitPrice - trade.entry_price
        : trade.entry_price - exitPrice;

    const pnl = difference * 10000;
    const closedAt = new Date().toISOString();

    const { error } = await supabase
      .from("bot_trades")
      .update({
        exit_price: exitPrice,
        pnl,
        status: "CLOSED",
        closed_at: closedAt,
      })
      .eq("id", trade.id)
      .eq("user_id", userId);

    if (error) {
      setMessage("Could not close demo position: " + error.message);
      return;
    }

    setTrades((current) =>
      current.map((item) =>
        item.id === trade.id
          ? {
              ...item,
              exit_price: exitPrice,
              pnl,
              status: "CLOSED",
              closed_at: closedAt,
            }
          : item
      )
    );

    const bot = bots.find((item) => item.id === trade.bot_id);

    if (bot) {
      const updated = {
        ...bot,
        wins: bot.wins + (pnl >= 0 ? 1 : 0),
        losses: bot.losses + (pnl < 0 ? 1 : 0),
        profit: bot.profit + pnl,
      };

      updateBot(bot.id, updated);
    }

    setMessage("Demo position closed.");

    void sendNotification(
      "Demo position closed",
      `${trade.bot_name} closed its ${trade.side} position on ${trade.pair}. Demo P/L: ${pnl.toFixed(2)}.`,
      pnl >= 0 ? "SUCCESS" : "WARNING"
    );
  };

  useEffect(() => {
    const appId = process.env.NEXT_PUBLIC_DERIV_APP_ID || "1089";
    const socket = new WebSocket(
      `wss://ws.derivws.com/websockets/v3?app_id=${appId}`
    );

    socket.onopen = () => {
      PAIRS.forEach((pair) => {
        socket.send(
          JSON.stringify({
            ticks: pair.symbol,
            subscribe: 1,
          })
        );
      });
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.tick?.symbol && data.tick?.quote !== undefined) {
          const pair = PAIRS.find(
            (item) => item.symbol === data.tick.symbol
          );

          if (!pair) return;

          const price = Number(data.tick.quote);

          setPrices((current) => ({
            ...current,
            [pair.name]: price,
          }));

          pricesRef.current[pair.name] = price;

          const history = historyRef.current[pair.name] || [];
          history.push(price);

          if (history.length > 30) history.shift();

          historyRef.current[pair.name] = history;
        }
      } catch {
        // Ignore malformed market messages.
      }
    };

    socket.onerror = () => {
      setMessage("Market connection problem. Live prices may be unavailable.");
    };

    return () => socket.close();
  }, []);

  useEffect(() => {
    if (!userId) return;

    const timer = window.setInterval(() => {
      const warning = checkProtection();

      if (warning) {
        if (!riskAlertSentRef.current) {
          riskAlertSentRef.current = true;
          void stopEveryBot(
            warning,
            "Risk protection activated",
            "WARNING"
          );
        }
        return;
      }

      riskAlertSentRef.current = false;

      const runningBots = bots.filter((bot) => bot.status === "RUNNING");

      for (const bot of runningBots) {
        const history = historyRef.current[bot.pair] || [];
        const price = pricesRef.current[bot.pair];

        if (!price || history.length < 5) continue;

        const previous = history[history.length - 2];
        const earlier = history[history.length - 5];

        if (previous === undefined || earlier === undefined) continue;

        let side: "BUY" | "SELL" | null = null;

        if (bot.strategy === "Trend Following") {
          if (price > previous && previous > earlier) side = "BUY";
          if (price < previous && previous < earlier) side = "SELL";
        }

        if (bot.strategy === "Moving Average Crossover") {
          const average =
            history.slice(-5).reduce((sum, value) => sum + value, 0) / 5;

          if (price > average && previous <= average) side = "BUY";
          if (price < average && previous >= average) side = "SELL";
        }

        if (bot.strategy === "RSI") {
          const changes = history.slice(-10).map((value, index, array) =>
            index === 0 ? 0 : value - array[index - 1]
          );

          const gains = changes.filter((value) => value > 0);
          const losses = changes.filter((value) => value < 0).map(Math.abs);

          const avgGain =
            gains.reduce((sum, value) => sum + value, 0) /
            Math.max(gains.length, 1);

          const avgLoss =
            losses.reduce((sum, value) => sum + value, 0) /
            Math.max(losses.length, 1);

          const rsi =
            avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

          if (rsi < 30) side = "BUY";
          if (rsi > 70) side = "SELL";
        }

        if (bot.strategy === "Breakout") {
          const recent = history.slice(-5);
          const high = Math.max(...recent.slice(0, -1));
          const low = Math.min(...recent.slice(0, -1));

          if (price > high) side = "BUY";
          if (price < low) side = "SELL";
        }

        if (side) {
          const alreadyOpen = openTrades.some(
            (trade) => trade.bot_id === bot.id
          );

          if (!alreadyOpen) {
            void openDemoTrade(bot, side, price);
          }
        }
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [bots, trades, risk, userId, prices]);

  const stopAll = () => {
    void stopEveryBot(
      "Emergency stop activated. All bots stopped.",
      "Emergency stop activated",
      "WARNING"
    );
  };

  const exportHistory = () => {
    const closed = trades.filter((trade) => trade.status === "CLOSED");

    const rows = [
      ["Bot", "Pair", "Side", "Entry", "Exit", "P/L", "Opened", "Closed"],
      ...closed.map((trade) => [
        trade.bot_name,
        trade.pair,
        trade.side,
        trade.entry_price,
        trade.exit_price ?? "",
        trade.pnl,
        trade.opened_at,
        trade.closed_at ?? "",
      ]),
    ];

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "oigo-demo-trade-history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-8">
        Loading OIGO Bot Centre...
      </main>
    );
  }

  const closedTrades = trades.filter((trade) => trade.status === "CLOSED");
  const totalProfit = closedTrades.reduce((sum, trade) => sum + trade.pnl, 0);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold text-green-400">OIGO TRADING</h1>
            <p className="text-slate-400">Automated Demo Bot Centre</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a href="/" className="bg-slate-700 px-4 py-2 rounded-lg">
              Dashboard
            </a>
            <a href="/risk" className="bg-blue-700 px-4 py-2 rounded-lg">
              Risk Management
            </a>
            <a href="/notifications" className="bg-green-700 px-4 py-2 rounded-lg">
              Notifications
            </a>
          </div>
        </header>

        <div className="rounded-xl border border-yellow-600 bg-yellow-950/30 p-4 text-yellow-200 text-sm">
          Demo trading only. Strategies are experimental and use live market
          ticks. No real broker orders are placed. Bots only operate while
          this page remains open.
        </div>

        {message && (
          <div className="rounded-lg bg-slate-800 border border-slate-600 p-3 text-sm">
            {message}
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 p-5 rounded-xl">
            <p className="text-slate-400 text-sm">Total bots</p>
            <p className="text-3xl font-bold">{bots.length}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-xl">
            <p className="text-slate-400 text-sm">Running bots</p>
            <p className="text-3xl font-bold text-green-400">
              {bots.filter((bot) => bot.status === "RUNNING").length}
            </p>
          </div>
          <div className="bg-slate-900 p-5 rounded-xl">
            <p className="text-slate-400 text-sm">Open demo positions</p>
            <p className="text-3xl font-bold">{openTrades.length}</p>
          </div>
          <div className="bg-slate-900 p-5 rounded-xl">
            <p className="text-slate-400 text-sm">Closed demo P/L</p>
            <p className={`text-3xl font-bold ${totalProfit >= 0 ? "text-green-400" : "text-red-400"}`}>
              {totalProfit.toFixed(2)}
            </p>
          </div>
        </section>

        <section className="bg-slate-900 rounded-xl p-5 space-y-4">
          <h2 className="text-xl font-bold">Create a new bot</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Bot name"
              className="bg-slate-800 rounded-lg p-3"
            />

            <select
              value={newPair}
              onChange={(e) => setNewPair(e.target.value)}
              className="bg-slate-800 rounded-lg p-3"
            >
              {PAIRS.map((pair) => (
                <option key={pair.name} value={pair.name}>{pair.name}</option>
              ))}
            </select>

            <select
              value={newStrategy}
              onChange={(e) => setNewStrategy(e.target.value as Strategy)}
              className="bg-slate-800 rounded-lg p-3"
            >
              <option>Trend Following</option>
              <option>Moving Average Crossover</option>
              <option>RSI</option>
              <option>Breakout</option>
            </select>

            <select
              value={newRisk}
              onChange={(e) => setNewRisk(Number(e.target.value))}
              className="bg-slate-800 rounded-lg p-3"
            >
              <option value={0.5}>0.5% risk setting</option>
              <option value={1}>1% risk setting</option>
              <option value={2}>2% risk setting</option>
            </select>
          </div>

          <button
            onClick={createBot}
            disabled={saving || !userId}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 px-5 py-3 rounded-lg font-bold"
          >
            {saving ? "Creating..." : "Create Bot"}
          </button>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">Your bots</h2>
          <button onClick={stopAll} className="bg-red-700 hover:bg-red-800 px-5 py-3 rounded-lg font-bold">
            Emergency Stop All
          </button>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {bots.map((bot) => (
            <div key={bot.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold">{bot.name}</h3>
                  <p className="text-slate-400 text-sm">{bot.pair} · {bot.strategy}</p>
                </div>
                <span className={`h-fit px-3 py-1 rounded-full text-xs font-bold ${
                  bot.status === "RUNNING"
                    ? "bg-green-900 text-green-300"
                    : bot.status === "PAUSED"
                    ? "bg-yellow-900 text-yellow-300"
                    : "bg-slate-700 text-slate-300"
                }`}>
                  {bot.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-800 p-3 rounded-lg">
                  <p className="text-slate-400">Live price</p>
                  <p className="font-bold">{prices[bot.pair]?.toFixed(5) ?? "Waiting..."}</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-lg">
                  <p className="text-slate-400">Risk setting</p>
                  <p className="font-bold">{bot.risk_percent}%</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-lg">
                  <p className="text-slate-400">Wins / Losses</p>
                  <p className="font-bold">{bot.wins} / {bot.losses}</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-lg">
                  <p className="text-slate-400">Demo P/L</p>
                  <p className="font-bold">{bot.profit.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const warning = checkProtection();

                    if (warning) {
                      setMessage(warning);

                      if (!riskAlertSentRef.current) {
                        riskAlertSentRef.current = true;
                        void sendNotification(
                          "Bot start blocked by risk protection",
                          warning,
                          "WARNING"
                        );
                      }
                      return;
                    }

                    updateBot(bot.id, { status: "RUNNING" });
                    setMessage(`${bot.name} started.`);

                    void sendNotification(
                      "Bot started",
                      `${bot.name} is now running on ${bot.pair}.`,
                      "SUCCESS"
                    );
                  }}
                  className="bg-green-700 hover:bg-green-800 px-4 py-2 rounded-lg"
                >
                  Start
                </button>

                <button
                  onClick={() => {
                    updateBot(bot.id, { status: "PAUSED" });
                    setMessage(`${bot.name} paused.`);

                    void sendNotification(
                      "Bot paused",
                      `${bot.name} has been paused.`,
                      "INFO"
                    );
                  }}
                  className="bg-yellow-700 hover:bg-yellow-800 px-4 py-2 rounded-lg"
                >
                  Pause
                </button>

                <button
                  onClick={() => {
                    updateBot(bot.id, { status: "STOPPED" });
                    setMessage(`${bot.name} stopped.`);

                    void sendNotification(
                      "Bot stopped",
                      `${bot.name} has been stopped.`,
                      "WARNING"
                    );
                  }}
                  className="bg-red-700 hover:bg-red-800 px-4 py-2 rounded-lg"
                >
                  Stop
                </button>
              </div>
            </div>
          ))}
        </div>

        <section className="bg-slate-900 rounded-xl p-5 space-y-4">
          <h2 className="text-xl font-bold">Open demo positions</h2>

          {openTrades.length === 0 ? (
            <p className="text-slate-400">No open demo positions.</p>
          ) : (
            openTrades.map((trade) => (
              <div key={trade.id} className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-700 pb-3">
                <div>
                  <p className="font-bold">{trade.bot_name} · {trade.side}</p>
                  <p className="text-sm text-slate-400">{trade.pair} · Entry {trade.entry_price}</p>
                </div>
                <button onClick={() => closeDemoTrade(trade)} className="bg-red-700 px-4 py-2 rounded-lg">
                  Close demo position
                </button>
              </div>
            ))
          )}
        </section>

        <section className="bg-slate-900 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-xl font-bold">Trade history</h2>
            <button onClick={exportHistory} className="bg-blue-700 px-4 py-2 rounded-lg">
              Export CSV
            </button>
          </div>

          {closedTrades.length === 0 ? (
            <p className="text-slate-400">No closed demo trades yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-slate-400 border-b border-slate-700">
                  <tr>
                    <th className="p-2">Bot</th>
                    <th className="p-2">Pair</th>
                    <th className="p-2">Side</th>
                    <th className="p-2">Entry</th>
                    <th className="p-2">Exit</th>
                    <th className="p-2">P/L</th>
                  </tr>
                </thead>
                <tbody>
                  {closedTrades.map((trade) => (
                    <tr key={trade.id} className="border-b border-slate-800">
                      <td className="p-2">{trade.bot_name}</td>
                      <td className="p-2">{trade.pair}</td>
                      <td className="p-2">{trade.side}</td>
                      <td className="p-2">{trade.entry_price}</td>
                      <td className="p-2">{trade.exit_price ?? "-"}</td>
                      <td className={`p-2 ${trade.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {trade.pnl.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
