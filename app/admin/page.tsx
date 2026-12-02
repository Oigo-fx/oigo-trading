
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

type AdminData = {
  total_users: number;
  users: {
    id: string;
    email: string | null;
    created_at: string;
  }[];
  total_demo_accounts: number;
  total_demo_balance: number;
  total_demo_trades: number;
  recent_trades: {
    user_id: string;
    pair: string;
    side: string;
    amount: number;
    created_at: string;
  }[];
  total_bots: number;
  running_bots: number;
  total_bot_trades: number;
};

export default function AdminPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAdminDashboard() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        if (!authData.user) {
          router.replace("/login");
          return;
        }

        const { data: result, error: rpcError } =
          await supabase.rpc("oigo_admin_dashboard");

        if (rpcError) throw rpcError;

        if (active) {
          setData(result as AdminData);
        }
      } catch (err: unknown) {
        console.error("Admin dashboard error:", err);

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load administrator dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAdminDashboard();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d16] text-white flex items-center justify-center">
        Loading OIGO Admin Centre...
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-[#080d16] text-white p-6">
        <div className="max-w-xl mx-auto mt-20 bg-[#111a29] border border-red-700 rounded-xl p-6">
          <h1 className="text-2xl font-bold text-red-400">
            ADMIN ACCESS DENIED
          </h1>
          <p className="text-gray-300 mt-3 break-words">
            {error || "Administrator information could not be loaded."}
          </p>
          <button
            onClick={() => router.replace("/")}
            className="mt-5 bg-blue-600 px-5 py-3 rounded-lg font-bold"
          >
            RETURN TO DASHBOARD
          </button>
        </div>
      </main>
    );
  }

  const stats = [
    {
      label: "REGISTERED USERS",
      value: data.total_users,
      color: "text-blue-400",
    },
    {
      label: "DEMO ACCOUNTS",
      value: data.total_demo_accounts,
      color: "text-purple-400",
    },
    {
      label: "DEMO TRADES",
      value: data.total_demo_trades,
      color: "text-green-400",
    },
    {
      label: "TOTAL BOTS",
      value: data.total_bots,
      color: "text-pink-400",
    },
    {
      label: "RUNNING BOTS",
      value: data.running_bots,
      color: "text-yellow-400",
    },
    {
      label: "BOT TRADES",
      value: data.total_bot_trades,
      color: "text-teal-400",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080d16] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-gray-800 pb-5">
          <div>
            <h1 className="text-3xl font-black text-green-400">
              OIGO ADMIN CENTRE
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Private platform management dashboard
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => router.replace("/")}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-bold"
            >
              MAIN DASHBOARD
            </button>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-bold"
            >
              LOG OUT
            </button>
          </div>
        </header>

        <div className="border border-green-800 bg-green-950/30 rounded-xl p-4">
          <p className="font-bold text-green-400">
            ADMINISTRATOR ACCESS VERIFIED
          </p>
          <p className="text-sm text-gray-300 mt-1">
            You are viewing platform-wide statistics. Trading figures shown
            here are demo data, not real-money trading activity.
          </p>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="bg-[#111a29] border border-gray-800 rounded-xl p-5"
            >
              <p className="text-gray-400 text-sm">{item.label}</p>
              <h2 className={`text-3xl font-black mt-3 ${item.color}`}>
                {Number(item.value).toLocaleString()}
              </h2>
            </div>
          ))}
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <h2 className="text-xl font-bold mb-3">
            Total Demo Account Balance
          </h2>
          <p className="text-3xl font-black text-green-400">
            ${Number(data.total_demo_balance).toLocaleString(
              "en-US",
              { minimumFractionDigits: 2, maximumFractionDigits: 2 }
            )}
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Combined virtual balances across demo accounts.
          </p>
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <h2 className="text-xl font-bold mb-4">
            Registered Users
          </h2>

          {data.users.length === 0 ? (
            <p className="text-gray-400">No registered users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="p-3">Email</th>
                    <th className="p-3">User ID</th>
                    <th className="p-3">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-800">
                      <td className="p-3">{user.email ?? "No email"}</td>
                      <td className="p-3 text-gray-400 break-all">
                        {user.id}
                      </td>
                      <td className="p-3 text-gray-400">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-gray-500 mt-3">
                Showing up to the 50 most recently registered users.
              </p>
            </div>
          )}
        </section>

        <section className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
          <h2 className="text-xl font-bold mb-4">
            Recent Demo Trading Activity
          </h2>

          {data.recent_trades.length === 0 ? (
            <p className="text-gray-400">No demo trades found.</p>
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
                  {data.recent_trades.map((trade, index) => (
                    <tr key={`${trade.user_id}-${trade.created_at}-${index}`} className="border-b border-gray-800">
                      <td className="p-3">{trade.pair}</td>
                      <td className={`p-3 font-bold ${
                        trade.side === "BUY"
                          ? "text-green-400"
                          : "text-red-400"
                      }`}>
                        {trade.side}
                      </td>
                      <td className="p-3">
                        ${Number(trade.amount).toFixed(2)}
                      </td>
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

        <footer className="text-center text-gray-500 text-xs py-5">
          OIGO TRADING ADMIN CENTRE © 2026
        </footer>
      </div>
    </main>
  );
}
