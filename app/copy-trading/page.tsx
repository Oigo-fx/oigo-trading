
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "../lib/supabase/client";

type CopyRecord = {
  id: string;
  provider_name: string;
  strategy: string;
  investment_amount: number;
  risk_percent: number;
  status: "RUNNING" | "STOPPED" | "PAUSED";
  total_profit: number;
  created_at: string;
};

const providers = [
  {
    name: "OIGO Trend Master",
    strategy: "Trend Following",
    description: "A sample strategy that follows general market direction.",
    risk: "Medium",
  },
  {
    name: "OIGO RSI Signals",
    strategy: "RSI",
    description: "A sample strategy based on RSI momentum signals.",
    risk: "Medium",
  },
  {
    name: "OIGO Breakout Pro",
    strategy: "Breakout",
    description: "A sample strategy that looks for price breakouts.",
    risk: "High",
  },
  {
    name: "OIGO Moving Average",
    strategy: "Moving Average Crossover",
    description: "A sample strategy using moving average crossovers.",
    risk: "Low",
  },
];

export default function CopyTradingPage() {
  const supabase = useMemo(() => createClient(), []);

  const [userId, setUserId] = useState("");
  const [records, setRecords] = useState<CopyRecord[]>([]);
  const [selectedProvider, setSelectedProvider] = useState(providers[0]);
  const [investment, setInvestment] = useState("100");
  const [risk, setRisk] = useState("1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadRecords = useCallback(async (currentUserId: string) => {
    const { data, error } = await supabase
      .from("copy_trading")
      .select("*")
      .eq("user_id", currentUserId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load copy trading settings: " + error.message);
      return;
    }

    setRecords((data || []) as CopyRecord[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        setMessage("Please log in to use Copy Trading.");
        setLoading(false);
        return;
      }

      setUserId(data.user.id);
      await loadRecords(data.user.id);

      if (active) setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [supabase, loadRecords]);

  async function followStrategy() {
    setMessage("");

    const amount = Number(investment);
    const riskValue = Number(risk);

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter a valid investment amount greater than zero.");
      return;
    }

    if (!Number.isFinite(riskValue) || riskValue <= 0 || riskValue > 100) {
      setMessage("Risk must be greater than 0 and no more than 100%.");
      return;
    }

    if (!userId) {
      setMessage("Please log in first.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("copy_trading").insert({
      user_id: userId,
      provider_name: selectedProvider.name,
      strategy: selectedProvider.strategy,
      investment_amount: amount,
      risk_percent: riskValue,
      status: "RUNNING",
      total_profit: 0,
    });

    if (error) {
      setMessage("Could not follow strategy: " + error.message);
    } else {
      setMessage("Strategy saved successfully. Demo following is now active.");
      await loadRecords(userId);
    }

    setSaving(false);
  }

  async function changeStatus(id: string, status: CopyRecord["status"]) {
    setMessage("");

    const { error } = await supabase
      .from("copy_trading")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage("Could not update strategy: " + error.message);
      return;
    }

    setMessage("Strategy status updated successfully.");
    await loadRecords(userId);
  }

  async function deleteStrategy(id: string) {
    const { error } = await supabase
      .from("copy_trading")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage("Could not delete strategy: " + error.message);
      return;
    }

    setMessage("Strategy removed successfully.");
    await loadRecords(userId);
  }

  const runningCount = records.filter(
    (record) => record.status === "RUNNING"
  ).length;

  const totalInvestment = records
    .filter((record) => record.status === "RUNNING")
    .reduce((total, record) => total + Number(record.investment_amount), 0);

  if (loading) {
    return (
      <main style={styles.page}>
        <p>Loading OIGO Copy Trading...</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <a href="/" style={styles.backLink}>← Back to Dashboard</a>

        <header style={styles.header}>
          <div>
            <p style={styles.eyebrow}>OIGO TRADING PLATFORM</p>
            <h1 style={styles.heading}>Copy Trading Centre</h1>
            <p style={styles.subtitle}>
              Choose and manage demo strategy-following configurations.
            </p>
          </div>
          <span style={styles.demoBadge}>DEMO ONLY</span>
        </header>

        <div style={styles.warning}>
          Demo mode: these strategies are examples. Following one saves your
          settings only. It does not copy real trades, connect to a broker,
          or guarantee profits.
        </div>

        {message && (
          <div style={styles.message} role="status">
            {message}
          </div>
        )}

        <section style={styles.statsGrid}>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Strategies followed</p>
            <h2 style={styles.statValue}>{records.length}</h2>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Currently running</p>
            <h2 style={styles.statValue}>{runningCount}</h2>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Demo allocation</p>
            <h2 style={styles.statValue}>${totalInvestment.toFixed(2)}</h2>
          </div>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Choose a strategy</h2>
          <p style={styles.sectionDescription}>
            These are sample OIGO strategies, not verified provider track records.
          </p>

          <div style={styles.providerGrid}>
            {providers.map((provider) => {
              const selected = selectedProvider.name === provider.name;

              return (
                <button
                  key={provider.name}
                  type="button"
                  onClick={() => setSelectedProvider(provider)}
                  style={{
                    ...styles.providerCard,
                    borderColor: selected ? "#22c55e" : "#293548",
                    background: selected ? "#10271f" : "#111827",
                  }}
                >
                  <div style={styles.providerTop}>
                    <strong>{provider.name}</strong>
                    <span style={styles.riskBadge}>{provider.risk} risk</span>
                  </div>
                  <p style={styles.strategyName}>{provider.strategy}</p>
                  <p style={styles.providerDescription}>{provider.description}</p>
                  <span style={styles.selectText}>
                    {selected ? "✓ Selected" : "Select strategy"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Configure demo following</h2>

          <div style={styles.formGrid}>
            <label style={styles.field}>
              <span>Selected strategy</span>
              <input
                value={selectedProvider.name}
                readOnly
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Demo investment amount ($)</span>
              <input
                type="number"
                min="1"
                step="1"
                value={investment}
                onChange={(event) => setInvestment(event.target.value)}
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Risk percentage (%)</span>
              <input
                type="number"
                min="0.01"
                max="100"
                step="0.1"
                value={risk}
                onChange={(event) => setRisk(event.target.value)}
                style={styles.input}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={followStrategy}
            disabled={saving || !userId}
            style={{
              ...styles.primaryButton,
              opacity: saving || !userId ? 0.6 : 1,
            }}
          >
            {saving ? "Saving..." : "Follow Demo Strategy"}
          </button>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>My followed strategies</h2>

          {records.length === 0 ? (
            <div style={styles.empty}>
              You have not followed any strategies yet. Choose one above to get started.
            </div>
          ) : (
            <div style={styles.recordsGrid}>
              {records.map((record) => (
                <div key={record.id} style={styles.recordCard}>
                  <div style={styles.recordHeader}>
                    <div>
                      <h3 style={styles.recordName}>{record.provider_name}</h3>
                      <p style={styles.strategyName}>{record.strategy}</p>
                    </div>
                    <span
                      style={{
                        ...styles.statusBadge,
                        color:
                          record.status === "RUNNING"
                            ? "#4ade80"
                            : record.status === "PAUSED"
                            ? "#facc15"
                            : "#cbd5e1",
                      }}
                    >
                      {record.status}
                    </span>
                  </div>

                  <div style={styles.recordDetails}>
                    <p>Demo investment: <strong>${Number(record.investment_amount).toFixed(2)}</strong></p>
                    <p>Risk setting: <strong>{record.risk_percent}%</strong></p>
                    <p>Recorded demo profit: <strong>${Number(record.total_profit).toFixed(2)}</strong></p>
                  </div>

                  <p style={styles.smallNote}>
                    Profit is not connected to live or bot execution.
                  </p>

                  <div style={styles.actions}>
                    {record.status !== "RUNNING" && (
                      <button
                        type="button"
                        onClick={() => changeStatus(record.id, "RUNNING")}
                        style={styles.actionButton}
                      >
                        Resume
                      </button>
                    )}

                    {record.status === "RUNNING" && (
                      <button
                        type="button"
                        onClick={() => changeStatus(record.id, "PAUSED")}
                        style={styles.actionButton}
                      >
                        Pause
                      </button>
                    )}

                    {record.status !== "STOPPED" && (
                      <button
                        type="button"
                        onClick={() => changeStatus(record.id, "STOPPED")}
                        style={styles.stopButton}
                      >
                        Stop
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteStrategy(record.id)}
                      style={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer style={styles.footer}>
          OIGO TRADING · Copy Trading Demo Centre
        </footer>
      </div>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "#080d18",
    color: "#f8fafc",
    padding: "28px 16px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  backLink: {
    color: "#86efac",
    textDecoration: "none",
    display: "inline-block",
    marginBottom: "25px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "22px",
  },
  eyebrow: {
    color: "#4ade80",
    letterSpacing: "2px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  heading: {
    fontSize: "clamp(28px, 5vw, 40px)",
    margin: "8px 0",
  },
  subtitle: {
    color: "#94a3b8",
    margin: 0,
  },
  demoBadge: {
    background: "#14532d",
    color: "#bbf7d0",
    borderRadius: "20px",
    padding: "9px 15px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  warning: {
    background: "#302512",
    border: "1px solid #806124",
    color: "#fde68a",
    borderRadius: "10px",
    padding: "14px",
    lineHeight: 1.6,
    marginBottom: "22px",
    fontSize: "14px",
  },
  message: {
    background: "#132b22",
    border: "1px solid #276749",
    color: "#bbf7d0",
    padding: "13px",
    borderRadius: "9px",
    marginBottom: "20px",
    overflowWrap: "anywhere",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    marginBottom: "28px",
  },
  statCard: {
    background: "#111827",
    border: "1px solid #293548",
    borderRadius: "12px",
    padding: "18px",
  },
  statLabel: {
    color: "#94a3b8",
    margin: 0,
    fontSize: "13px",
  },
  statValue: {
    fontSize: "26px",
    margin: "12px 0 0",
  },
  section: {
    marginTop: "28px",
    background: "#0e1625",
    border: "1px solid #293548",
    borderRadius: "14px",
    padding: "20px",
  },
  sectionTitle: {
    margin: "0 0 8px",
    fontSize: "21px",
  },
  sectionDescription: {
    color: "#94a3b8",
    fontSize: "13px",
    marginBottom: "18px",
  },
  providerGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  providerCard: {
    color: "#f8fafc",
    border: "1px solid #293548",
    borderRadius: "12px",
    padding: "17px",
    textAlign: "left",
    cursor: "pointer",
  },
  providerTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  riskBadge: {
    fontSize: "11px",
    color: "#cbd5e1",
    background: "#263449",
    padding: "5px 8px",
    borderRadius: "12px",
  },
  strategyName: {
    color: "#4ade80",
    fontSize: "13px",
  },
  providerDescription: {
    color: "#94a3b8",
    fontSize: "13px",
    lineHeight: 1.5,
    minHeight: "40px",
  },
  selectText: {
    color: "#86efac",
    fontSize: "13px",
    fontWeight: "bold",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
    margin: "18px 0",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    color: "#cbd5e1",
    fontSize: "13px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    borderRadius: "8px",
    border: "1px solid #39465b",
    background: "#080d18",
    color: "#fff",
    fontSize: "15px",
  },
  primaryButton: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "14px 20px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  empty: {
    background: "#111827",
    borderRadius: "10px",
    padding: "22px",
    color: "#94a3b8",
    lineHeight: 1.6,
  },
  recordsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "15px",
    marginTop: "18px",
  },
  recordCard: {
    background: "#111827",
    border: "1px solid #293548",
    borderRadius: "12px",
    padding: "17px",
    minWidth: 0,
  },
  recordHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "10px",
  },
  recordName: {
    margin: 0,
    fontSize: "17px",
  },
  statusBadge: {
    fontSize: "11px",
    fontWeight: "bold",
  },
  recordDetails: {
    color: "#cbd5e1",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  smallNote: {
    color: "#94a3b8",
    fontSize: "11px",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "15px",
  },
  actionButton: {
    background: "#1d4ed8",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "9px 12px",
    cursor: "pointer",
  },
  stopButton: {
    background: "#92400e",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "9px 12px",
    cursor: "pointer",
  },
  deleteButton: {
    background: "#7f1d1d",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "9px 12px",
    cursor: "pointer",
  },
  footer: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "12px",
    marginTop: "35px",
  },
};
