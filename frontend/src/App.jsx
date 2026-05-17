import { useState, useEffect } from "react";

const mockData = [
  {
    id: "abc123",
    subject: "Q3 Budget Review — Action Required",
    summary:
      "• Finance team requests approval for Q3 budget by Friday EOD.\n• Total proposed budget: $240,000 — up 12% from Q2.\n• Three line items flagged for review: travel, software licenses, and contractor fees.\n• Department heads must submit justifications by Thursday.\n• Meeting scheduled Friday 2PM to finalize.",
    timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: "def456",
    subject: "Re: New Onboarding Process for Engineering",
    summary:
      "• HR is rolling out a new 2-week onboarding plan starting next month.\n• Engineers will shadow 3 teams before being assigned to a project.\n• A buddy system will be introduced for all new hires.\n• Feedback from last cohort cited lack of codebase orientation — now addressed.\n• All managers must complete onboarding training by Oct 1.",
    timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: "ghi789",
    subject: "Client Feedback: Website Redesign Project",
    summary:
      "• Client is overall satisfied with the new homepage design.\n• Requested changes: larger CTA button, different hero image, and adjusted color palette.\n• Mobile responsiveness praised as a major improvement.\n• Next review call set for Tuesday at 11AM.\n• Final delivery deadline remains unchanged: October 15.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

function timeAgo(isoString) {
  const diff = Math.floor((Date.now() - new Date(isoString)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function BulletPoint({ text }) {
  const clean = text.replace(/^[•\-\*]\s*/, "");
  return (
    <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "8px" }}>
      <span style={{
        width: "6px", height: "6px", borderRadius: "50%",
        background: "#00e5a0", flexShrink: 0, marginTop: "7px"
      }} />
      <span style={{ color: "#c8d4e0", fontSize: "14px", lineHeight: "1.6" }}>{clean}</span>
    </div>
  );
}

function EmailCard({ email, index }) {
  const [expanded, setExpanded] = useState(false);
  const lines = email.summary.split("\n").filter(l => l.trim());

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      style={{
        background: expanded ? "rgba(0,229,160,0.04)" : "rgba(255,255,255,0.03)",
        border: expanded ? "1px solid rgba(0,229,160,0.3)" : "1px solid rgba(255,255,255,0.07)",
        borderRadius: "14px",
        padding: "20px 24px",
        cursor: "pointer",
        transition: "all 0.25s ease",
        animationDelay: `${index * 80}ms`,
        animation: "slideIn 0.4s ease both",
      }}
      onMouseEnter={e => {
        if (!expanded) e.currentTarget.style.border = "1px solid rgba(0,229,160,0.15)";
      }}
      onMouseLeave={e => {
        if (!expanded) e.currentTarget.style.border = "1px solid rgba(255,255,255,0.07)";
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <div style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: "#00e5a0", boxShadow: "0 0 8px #00e5a0",
              flexShrink: 0
            }} />
            <span style={{
              color: "#f0f4f8", fontWeight: "600", fontSize: "15px",
              fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em"
            }}>
              {email.subject}
            </span>
          </div>
          {!expanded && (
            <p style={{
              color: "#6b7f96", fontSize: "13px", margin: "0 0 0 18px",
              lineHeight: "1.5", fontFamily: "'DM Sans', sans-serif"
            }}>
              {lines[0]?.replace(/^[•\-\*]\s*/, "").substring(0, 90)}…
            </p>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px", flexShrink: 0 }}>
          <span style={{
            color: "#3d5068", fontSize: "12px",
            fontFamily: "'DM Mono', monospace"
          }}>{timeAgo(email.timestamp)}</span>
          <span style={{
            background: "rgba(0,229,160,0.1)", color: "#00e5a0",
            padding: "2px 10px", borderRadius: "20px", fontSize: "11px",
            fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em"
          }}>
            {lines.length} points
          </span>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: "18px", paddingTop: "18px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {lines.map((line, i) => <BulletPoint key={i} text={line} />)}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [emails, setEmails] = useState(mockData);
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [pulse, setPulse] = useState(false);

  const fetchSummaries = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/api/summaries");
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) setEmails(data);
      }
    } catch {
      // Backend not running — use mock data
    }
    setLoading(false);
    setLastRefresh(new Date());
    setPulse(true);
    setTimeout(() => setPulse(false), 600);
  };

  useEffect(() => {
    fetchSummaries();
    const interval = setInterval(fetchSummaries, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080e18; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulseGlow {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e2d3d; border-radius: 2px; }
      `}</style>

      <div style={{
        minHeight: "100vh", background: "#080e18",
        fontFamily: "'DM Sans', sans-serif",
        padding: "0",
      }}>

        {/* Background grid */}
        <div style={{
          position: "fixed", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(0,229,160,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,160,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          zIndex: 0
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: "760px", margin: "0 auto", padding: "48px 24px 80px" }}>

          {/* Header */}
          <div style={{ marginBottom: "48px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "18px"
              }}>✉️</div>
              <h1 style={{
                color: "#f0f4f8", fontSize: "26px", fontWeight: "700",
                letterSpacing: "-0.03em"
              }}>Email Summarizer</h1>
            </div>
            <p style={{ color: "#3d5068", fontSize: "14px", marginLeft: "48px" }}>
              AI-powered inbox intelligence · Auto-refreshes every 30s
            </p>
          </div>

          {/* Stats bar */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
            gap: "12px", marginBottom: "32px"
          }}>
            {[
              { label: "Summaries", value: emails.length, unit: "total" },
              { label: "Last Sync", value: lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), unit: "" },
              { label: "Agent Status", value: "Active", unit: "" },
            ].map((stat, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "12px", padding: "16px 20px"
              }}>
                <div style={{ color: "#3d5068", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px" }}>
                  {stat.label}
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                  <span style={{
                    color: i === 2 ? "#00e5a0" : "#f0f4f8",
                    fontSize: "22px", fontWeight: "700",
                    fontFamily: "'DM Mono', monospace"
                  }}>{stat.value}</span>
                  {stat.unit && <span style={{ color: "#3d5068", fontSize: "12px" }}>{stat.unit}</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Toolbar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <span style={{ color: "#3d5068", fontSize: "13px", fontFamily: "'DM Mono', monospace" }}>
              {emails.length} emails summarized
            </span>
            <button
              onClick={fetchSummaries}
              disabled={loading}
              style={{
                background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.3)",
                color: "#00e5a0", padding: "8px 18px", borderRadius: "8px",
                fontSize: "13px", cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'DM Sans', sans-serif", fontWeight: "500",
                display: "flex", alignItems: "center", gap: "8px",
                opacity: loading ? 0.6 : 1, transition: "all 0.2s"
              }}
            >
              <span style={{ animation: loading ? "spin 1s linear infinite" : "none", display: "inline-block" }}>↻</span>
              {loading ? "Syncing…" : "Refresh"}
            </button>
          </div>

          {/* Email list */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {emails.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "60px 20px",
                color: "#3d5068", fontSize: "14px"
              }}>
                <div style={{ fontSize: "32px", marginBottom: "12px" }}>📭</div>
                No summaries yet. Start your n8n workflow to begin.
              </div>
            ) : (
              emails.map((email, i) => (
                <EmailCard key={email.id || i} email={email} index={i} />
              ))
            )}
          </div>

          {/* Footer */}
          <div style={{
            marginTop: "48px", textAlign: "center",
            color: "#1e2d3d", fontSize: "12px", fontFamily: "'DM Mono', monospace"
          }}>
            n8n · Claude AI · Node.js · React
          </div>
        </div>
      </div>
    </>
  );
}