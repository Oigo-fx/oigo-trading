
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "../lib/supabase/client";

type RiskSettings = {
  daily_loss_limit: number;
  max_drawdown_percent: number;
  max_open_positions: number;
  protection_enabled: boolean;
};

const DEFAULT_SETTINGS: RiskSettings = {
  daily_loss_limit: 100,
  max_drawdown_percent: 10,
  max_open_positions: 5,
  protection_enabled: true,
};

export default function RiskPage() {
  // Keep one Supabase client instance for this page.
  const supabase = useMemo(() => createClient(), []);

  const [settings, setSettings] =
    useState<RiskSettings>(DEFAULT_SETTINGS);

  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const [todayProfit, setTodayProfit] = useState(0);
  const [openPositions, setOpenPositions] = useState(0);

  useEffect(() => {
    let active = true;

    const loadRiskSettings = async () => {
      setLoading(true);

      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError || !auth.user) {
        window.location.href = "/login";
        return;
      }

      setUserId(auth.user.id);

      const { data, error } = await supabase
        .from("risk_settings")
        .select("*")
        .eq("user_id", auth.user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setMessage("Could not load risk settings: " + error.message);
        setMessageType("error");
      } else if (data) {
        setSettings({
          daily_loss_limit: Number(data.daily_loss_limit),
          max_drawdown_percent: Number(data.max_drawdown_percent),
          max_open_positions: Number(data.max_open_positions),
          protection_enabled: Boolean(data.protection_enabled),
        });
      }

      const { data: tradeData, error: tradeError } = await supabase
        .from("bot_trades")
        .select("pnl,status,closed_at")
        .eq("user_id", auth.user.id);

      if (!active) return;

      if (tradeError) {
        setMessage("Could not load trade information: " + tradeError.message);
        setMessageType("error");
      } else {
        const today = new Date().toLocaleDateString();

        const closedToday = (tradeData || []).filter(
          (trade: any) =>
            trade.status === "CLOSED" &&
            trade.closed_at &&
            new Date(trade.closed_at).toLocaleDateString() === today
        );

        const profit = closedToday.reduce(
          (sum: number, trade: any) =>
            sum + Number(trade.pnl || 0),
          0
        );

        setTodayProfit(profit);

        setOpenPositions(
          (tradeData || []).filter(
            (trade: any) => trade.status === "OPEN"
          ).length
        );
      }

      setLoading(false);
    };

    loadRiskSettings();

    return () => {
      active = false;
    };
  }, [supabase]);

  const changeSetting = (
    field: keyof RiskSettings,
    value: number | boolean
  ) => {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const saveSettings = async () => {
    if (!userId) {
      setMessage("Your account is not ready. Please refresh the page.");
      setMessageType("error");
      return;
    }

    if (
      !Number.isFinite(settings.daily_loss_limit) ||
      settings.daily_loss_limit <= 0 ||
      !Number.isFinite(settings.max_drawdown_percent) ||
      settings.max_drawdown_percent < 0 ||
      settings.max_drawdown_percent > 100 ||
      !Number.isInteger(settings.max_open_positions) ||
      settings.max_open_positions < 1 ||
      settings.max_open_positions > 50
    ) {
      setMessage("Please enter valid risk settings.");
      setMessageType("error");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("risk_settings")
      .upsert(
        {
          user_id: userId,
          daily_loss_limit: settings.daily_loss_limit,
          max_drawdown_percent: settings.max_drawdown_percent,
          max_open_positions: settings.max_open_positions,
          protection_enabled: settings.protection_enabled,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (error) {
      setMessage("Could not save settings: " + error.message);
      setMessageType("error");
    } else {
      setMessage("Risk settings saved successfully.");
      setMessageType("success");
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-8">
        Loading Risk Management...
      </main>
    );
  }

  const lossUsed = Math.max(0, -todayProfit);

  const lossPercentage = Math.min(
    100,
    (lossUsed / settings.daily_loss_limit) * 100
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        <header className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold text-green-400">
              Risk Management Centre
            </h1>
            <p className="text-slate-400">
              Manage your OIGO demo trading protection settings.
            </p>
          </div>

          <a
            href="/bots"
            className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg"
          >
            Bot Centre
          </a>
        </header>

        <div className="rounded-xl border border-yellow-600 bg-yellow-950/30 p-4 text-yellow-200 text-sm">
          These settings are used by the OIGO demo Bot Centre while it is
          open. They do not protect real-money broker accounts.
        </div>

        {message && (
          <div
            role="status"
            className={`p-4 rounded-lg border text-sm ${
              messageType === "success"
                ? "bg-green-950 border-green-700 text-green-300"
                : "bg-red-950 border-red-700 text-red-300"
            }`}
          >
            {message}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="bg-slate-900 rounded-xl p-5">
            <p className="text-slate-400 text-sm">
              Today's closed demo P/L
            </p>
            <p
              className={`text-2xl font-bold ${
                todayProfit >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              {todayProfit.toFixed(2)}
            </p>
          </div>

          <div className="bg-slate-900 rounded-xl p-5">
            <p className="text-slate-400 text-sm">
              Open demo positions
            </p>
            <p className="text-2xl font-bold">
              {openPositions}
            </p>
          </div>

          <div className="bg-slate-900 rounded-xl p-5">
            <p className="text-slate-400 text-sm">
              Daily loss limit
            </p>
            <p className="text-2xl font-bold">
              {settings.daily_loss_limit.toFixed(2)}
            </p>
          </div>

        </section>

        <section className="bg-slate-900 rounded-xl p-5 space-y-5">

          <div className="flex justify-between items-center gap-3">
            <h2 className="text-xl font-bold">
              Protection Settings
            </h2>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                settings.protection_enabled
                  ? "bg-green-900 text-green-300"
                  : "bg-red-900 text-red-300"
              }`}
            >
              {settings.protection_enabled ? "ENABLED" : "DISABLED"}
            </span>
          </div>

          <label className="flex items-center justify-between gap-4 bg-slate-800 p-4 rounded-lg">
            <span>
              <span className="block font-bold">
                Enable risk protection
              </span>
              <span className="block text-sm text-slate-400">
                Apply supported limits to new demo positions.
              </span>
            </span>

            <input
              type="checkbox"
              checked={settings.protection_enabled}
              onChange={(e) =>
                changeSetting("protection_enabled", e.target.checked)
              }
              className="w-5 h-5 accent-green-500"
            />
          </label>

          <div>
            <label className="block font-semibold mb-2">
              Daily loss limit
            </label>

            <input
              type="number"
              min="1"
              step="1"
              value={settings.daily_loss_limit}
              onChange={(e) =>
                changeSetting(
                  "daily_loss_limit",
                  Number(e.target.value)
                )
              }
              className="w-full bg-slate-800 rounded-lg p-3"
            />

            <p className="text-xs text-slate-400 mt-1">
              Stops bots from opening new demo positions after
              recorded closed losses reach this amount.
            </p>
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Maximum drawdown percentage
            </label>

            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={settings.max_drawdown_percent}
              onChange={(e) =>
                changeSetting(
                  "max_drawdown_percent",
                  Number(e.target.value)
                )
              }
              className="w-full bg-slate-800 rounded-lg p-3"
            />

            <p className="text-xs text-slate-400 mt-1">
              This setting is saved but automatic drawdown
              enforcement is not implemented yet.
            </p>
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Maximum open positions
            </label>

            <input
              type="number"
              min="1"
              max="50"
              step="1"
              value={settings.max_open_positions}
              onChange={(e) =>
                changeSetting(
                  "max_open_positions",
                  Number(e.target.value)
                )
              }
              className="w-full bg-slate-800 rounded-lg p-3"
            />

            <p className="text-xs text-slate-400 mt-1">
              Limits the total number of open demo positions
              across your bots.
            </p>
          </div>

          <button
            type="button"
            onClick={saveSettings}
            disabled={saving || !userId}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 p-4 rounded-lg font-bold"
          >
            {saving ? "Saving settings..." : "Save Risk Settings"}
          </button>

        </section>

        <section className="bg-slate-900 rounded-xl p-5 space-y-3">
          <h2 className="text-xl font-bold">
            Daily Loss Monitor
          </h2>

          <div className="flex justify-between text-sm">
            <span className="text-slate-400">
              Recorded loss used
            </span>
            <span>
              {lossUsed.toFixed(2)} / {settings.daily_loss_limit.toFixed(2)}
            </span>
          </div>

          <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${
                lossPercentage >= 100
                  ? "bg-red-500"
                  : "bg-green-500"
              }`}
              style={{ width: `${lossPercentage}%` }}
            />
          </div>

          <p className="text-xs text-slate-400">
            This monitor uses closed demo trade results for today.
            It does not include unrealized losses on open positions.
          </p>
        </section>

      </div>
    </main>
  );
}
