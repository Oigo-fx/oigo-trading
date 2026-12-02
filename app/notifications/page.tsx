
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "../lib/supabase/client";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  read: boolean;
  created_at: string;
};

export default function NotificationsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadNotifications = useCallback(async () => {
    setError("");

    try {
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!auth.user) {
        window.location.href = "/login";
        return;
      }

      const { data, error: queryError } = await supabase
        .from("notifications")
        .select("id, title, message, type, read, created_at")
        .eq("user_id", auth.user.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (queryError) throw queryError;

      setNotifications((data ?? []) as Notification[]);
    } catch (err: unknown) {
      const problem = err as {
        message?: string;
        details?: string;
        code?: string;
      };

      setError([
        problem.message ?? "Could not load notifications.",
        problem.details ?? "",
        problem.code ?? "",
      ].filter(Boolean).join(" | "));
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function markRead(id: string) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Please log in again.");

      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", id)
        .eq("user_id", auth.user.id);

      if (error) throw error;

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, read: true } : item
        )
      );

      setSuccess("Notification marked as read.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function markAllRead() {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Please log in again.");

      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_id", auth.user.id)
        .eq("read", false);

      if (error) throw error;

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true }))
      );

      setSuccess("All notifications marked as read.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotification(id: string) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Please log in again.");

      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("id", id)
        .eq("user_id", auth.user.id);

      if (error) throw error;

      setNotifications((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setSuccess("Notification deleted.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  const unread = notifications.filter((item) => !item.read).length;

  const typeColor: Record<string, string> = {
    INFO: "border-blue-500 text-blue-400",
    SUCCESS: "border-green-500 text-green-400",
    WARNING: "border-yellow-500 text-yellow-400",
    ERROR: "border-red-500 text-red-400",
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d16] text-white flex items-center justify-center">
        Loading notifications...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d16] text-white p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        <header className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-3xl font-black text-green-400">
              NOTIFICATIONS CENTRE
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Your OIGO TRADING alerts and updates
            </p>
          </div>

          <a
            href="/"
            className="bg-gray-700 hover:bg-gray-600 rounded-lg px-4 py-2 font-bold"
          >
            DASHBOARD
          </a>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">TOTAL NOTIFICATIONS</p>
            <h2 className="text-3xl font-black mt-2">
              {notifications.length}
            </h2>
          </div>

          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">UNREAD</p>
            <h2 className="text-3xl font-black text-yellow-400 mt-2">
              {unread}
            </h2>
          </div>

          <div className="bg-[#111a29] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">READ</p>
            <h2 className="text-3xl font-black text-green-400 mt-2">
              {notifications.length - unread}
            </h2>
          </div>
        </section>

        {error && (
          <div className="bg-red-950/40 border border-red-500 rounded-xl p-4">
            <p className="font-bold text-red-400">ERROR</p>
            <p className="text-sm text-red-200 mt-2 break-words">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-950/40 border border-green-500 rounded-xl p-4">
            <p className="text-green-400 font-bold">{success}</p>
          </div>
        )}

        <section className="flex flex-wrap gap-3">
          <button
            onClick={loadNotifications}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg px-4 py-3 font-bold"
          >
            REFRESH
          </button>

          <button
            onClick={markAllRead}
            disabled={saving || unread === 0}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-lg px-4 py-3 font-bold"
          >
            MARK ALL READ
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">RECENT ALERTS</h2>

          {notifications.length === 0 ? (
            <div className="bg-[#111a29] border border-gray-800 rounded-xl p-8 text-center">
              <h3 className="font-bold text-lg">No notifications yet</h3>
              <p className="text-gray-400 text-sm mt-2">
                Your alerts will appear here when notifications are created.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <article
                key={item.id}
                className={`bg-[#111a29] border rounded-xl p-4 ${
                  item.read ? "border-gray-800" : "border-green-700"
                }`}
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-black border rounded px-2 py-1 ${
                        typeColor[item.type] ?? typeColor.INFO
                      }`}>
                        {item.type}
                      </span>

                      {!item.read && (
                        <span className="text-xs text-yellow-400 font-bold">
                          NEW
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold mt-3">{item.title}</h3>
                    <p className="text-sm text-gray-400 mt-2 break-words">
                      {item.message}
                    </p>

                    <p className="text-xs text-gray-500 mt-3">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 items-start">
                    {!item.read && (
                      <button
                        onClick={() => markRead(item.id)}
                        disabled={saving}
                        className="bg-green-700 hover:bg-green-600 disabled:opacity-50 px-3 py-2 rounded-lg text-xs font-bold"
                      >
                        MARK READ
                      </button>
                    )}

                    <button
                      onClick={() => deleteNotification(item.id)}
                      disabled={saving}
                      className="bg-red-700 hover:bg-red-600 disabled:opacity-50 px-3 py-2 rounded-lg text-xs font-bold"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        <footer className="text-center text-xs text-gray-500 py-4">
          OIGO TRADING © 2026 | NOTIFICATIONS
        </footer>
      </div>
    </main>
  );
}
