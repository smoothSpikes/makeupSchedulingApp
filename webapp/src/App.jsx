import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import { useEffect } from "react";
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

const ROLES = [
  { id: "student", label: "Student" },
  { id: "instructor", label: "Instructor" },
  { id: "admin", label: "Admin" },
];




const API = "http://localhost:3001/api";

// ─── API HELPERS ───
async function api(path, opts = {}) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...opts, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ─── ICONS (inline SVG components) ───
const Icons = {
  calendar: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  bell: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
    </svg>
  ),
  check: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
    </svg>
  ),
  x: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  logout: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  plus: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  clock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  user: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  db: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
    </svg>
  ),
};

// ─── STATUS BADGE ───
function StatusBadge({ status }) {
  const map = {
    APPROVED: { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
    PENDING: { color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
    REJECTED: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
    CANCELLED: { color: "#64748b", bg: "#f8fafc", border: "#e2e8f0" },
    CONFIRMED: { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
    DECLINED: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
  };
  const s = map[status] || map.PENDING;
  return (
    <span style={{ fontSize: 11, fontWeight: 600, color: s.color, background: s.bg, border: `1px solid ${s.border}`, borderRadius: 100, padding: "3px 10px", whiteSpace: "nowrap" }}>
      {status}
    </span>
  );
}

// ─── FORMAT DATE ───
function fmtDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " · " +
    dt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

// ─── MAIN APP ───
export default function App() {
  const [view, setView] = useState("landing");
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 60);
    const token = localStorage.getItem("token");
    if (token) {
      api("/auth/me").then(d => { setUser(d.user); setView("dashboard"); }).catch(() => localStorage.removeItem("token"));
    }
  }, []);

  function handleLogin(userData, token) {
    localStorage.setItem("token", token);
    setUser(userData);
    setView("dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    setView("landing");
  }

  const fade = (d = 0) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(16px)",
    transition: `opacity 0.5s ease ${d}s, transform 0.5s ease ${d}s`,
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Outfit', 'Helvetica Neue', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&display=swap" rel="stylesheet" />
      {view === "landing" && <Landing fade={fade} onSignIn={() => setView("login")} />}
      {view === "login" && <Login onLogin={handleLogin} onBack={() => setView("landing")} />}
      {view === "dashboard" && user && (
        user.role_name === "Student" ? <StudentDashboard user={user} onLogout={handleLogout} /> :
        user.role_name === "Instructor" ? <InstructorDashboard user={user} onLogout={handleLogout} /> :
        <AdminDashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════
// LANDING PAGE
// ══════════════════════════════════════════════════════
function Landing({ fade, onSignIn }) {
  return (
    <main>
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(248,250,252,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid #e2e8f0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 2rem", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#1e40af,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>{Icons.calendar}</div>
            <span style={{ fontWeight: 600, fontSize: 15, color: "#0f172a" }}>MakeupSession<span style={{ color: "#3b82f6" }}>AUI</span></span>
          </div>
          <button onClick={onSignIn} style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Sign in</button>
        </div>
      </nav>

      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "80px 2rem 60px", display: "grid", gridTemplateColumns: "1fr 400px", gap: "4rem", alignItems: "center" }}>
        <div>
          <h1 style={{ ...fade(0.05), fontFamily: "'Fraunces', serif", fontSize: 52, lineHeight: 1.08, color: "#0f172a", margin: "0 0 20px", letterSpacing: "-1.5px", fontWeight: 700 }}>
            Makeup Session{" "}<span style={{ color: "#3b82f6" }}>Platform</span>
          </h1>
          <p style={{ ...fade(0.12), fontSize: 17, color: "#475569", lineHeight: 1.7, margin: "0 0 36px", maxWidth: 460 }}>
            A platform for AUI instructors, administrators, and students to coordinate makeup classes — from proposal to confirmation.
          </p>
          <div style={{ ...fade(0.18), display: "flex", gap: 12 }}>
            <button onClick={onSignIn} style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: 10, padding: "13px 28px", fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Get started →</button>
          </div>
        </div>

        <div style={{ ...fade(0.15), background: "#fff", borderRadius: 18, border: "1px solid #e2e8f0", padding: "24px", boxShadow: "0 4px 40px rgba(15,23,42,0.06)" }}>
          <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, letterSpacing: "0.5px", marginBottom: 14, textTransform: "uppercase" }}>Session preview</div>
          {[
            { id: "9002", course: "CSC 3326-01", prof: "Dr. Assem", loc: "Building 5 - Room 005", status: "APPROVED" },
            { id: "9003", course: "CSC 3309-01", prof: "Dr. Hourrane", loc: "Online", status: "APPROVED" },
            { id: "9005", course: "CSC 3371-01", prof: "Dr. Abouaomar", loc: "Building 5 - Room 014", status: "PENDING" },
            { id: "9009", course: "SOC 1301-01", prof: "Dr. Maghraoui", loc: "Building 2 - Room 004", status: "REJECTED" },
          ].map((s, i) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 3 ? "1px solid #f1f5f9" : "none" }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#3b82f6" }}>#{s.id}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a" }}>{s.course} · {s.prof}</div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{s.loc}</div>
              </div>
              <StatusBadge status={s.status} />
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "160px 2rem 40px" }}>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 36, color: "#0f172a", textAlign: "center", margin: "0 0 40px", letterSpacing: "-0.5px" }}>How it works</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {[
            { icon: Icons.calendar, title: "Propose", desc: "Instructor submits a makeup session with room, time, and mode." },
            { icon: Icons.check, title: "Approve", desc: "Admin reviews the proposal with automatic conflict detection." },
            { icon: Icons.user, title: "Confirm", desc: "Students confirm or decline attendance for approved sessions." },
            { icon: Icons.bell, title: "Notify", desc: "Everyone gets real-time notifications on status changes." },
          ].map((f, i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "24px", transition: "box-shadow 0.2s, border-color 0.2s", cursor: "default" }}
              onMouseOver={e => { e.currentTarget.style.boxShadow = "0 8px 32px rgba(15,23,42,0.07)"; e.currentTarget.style.borderColor = "#bfdbfe"; }}
              onMouseOut={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = "#e2e8f0"; }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#3b82f6", marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0f172a", margin: "0 0 6px" }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 2rem", textAlign: "center" }}>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 30, color: "#0f172a", margin: "0 0 16px" }}>Ready to sign in?</h2>
        <button onClick={onSignIn} style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: 10, padding: "13px 32px", fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Sign in to your account</button>
      </section>

      <footer style={{ borderTop: "1px solid #e2e8f0", padding: "24px 2rem", marginTop: 40 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>© 2026 Al Akhawayn University</span>
        </div>
      </footer>
    </main>
  );
}

// ══════════════════════════════════════════════════════
// LOGIN PAGE
// ══════════════════════════════════════════════════════
function Login({ onLogin, onBack }) {
  const [role, setRole] = useState("Student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const placeholders = { Student: "a.haddad@aui.ma", Instructor: "n.assem@aui.ma", Admin: "f.alami@aui.ma" };
  const descriptions = {
    Student: "View approved sessions, confirm attendance, and receive notifications.",
    Instructor: "Propose makeup sessions, track approvals, and manage confirmations.",
    Admin: "Review proposals, detect conflicts, and manage the session lifecycle.",
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setError(""); setLoading(true);
    try {
      const data = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
      <div style={{ background: "linear-gradient(160deg,#1e3a8a 0%,#1e40af 55%,#2563eb 100%)", display: "flex", flexDirection: "column", justifyContent: "center", padding: "60px 48px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.07)", top: -80, left: -80 }} />
        <div style={{ position: "absolute", width: 280, height: 280, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.05)", bottom: 40, right: -60 }} />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 380 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", marginBottom: 28 }}>{Icons.calendar}</div>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 32, color: "#fff", margin: "0 0 12px", lineHeight: 1.15, fontWeight: 700 }}>Makeup Session<br />Management System</h2>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.6)", margin: "0 0 32px", lineHeight: 1.6 }}>Al Akhawayn University · Ifrane</p>
          {[
            { l: "CSC 3326-01 · Dr. Assem", s: "Approved", c: "#86efac" },
            { l: "CSC 3309-01 · Dr. Hourrane", s: "Online", c: "#93c5fd" },
            { l: "CSC 3371-01 · Pending", s: "Pending", c: "#fde68a" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.08)", borderRadius: 10, padding: "11px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid rgba(255,255,255,0.09)", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.82)" }}>{s.l}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: s.c }}>{s.s}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "60px 48px", background: "#fff" }}>
        <div style={{ maxWidth: 380, width: "100%" }}>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#0f172a", margin: "0 0 4px", fontWeight: 700 }}>Welcome back</h1>
          <p style={{ fontSize: 14, color: "#94a3b8", margin: "0 0 28px" }}>Sign in with your AUI email</p>

          <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 10, padding: 3, marginBottom: 24, gap: 2 }}>
            {["Student", "Instructor", "Admin"].map(r => (
              <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: "8px 0", borderRadius: 7, border: "none", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s", background: role === r ? "#fff" : "transparent", color: role === r ? "#1e40af" : "#64748b", boxShadow: role === r ? "0 1px 4px rgba(15,23,42,0.08)" : "none" }}>{r}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={placeholders[role]}
                style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1px solid #e2e8f0", fontSize: 14, fontFamily: "inherit", color: "#0f172a", background: "#fafafa", outline: "none", boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor = "#3b82f6"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1px solid #e2e8f0", fontSize: 14, fontFamily: "inherit", color: "#0f172a", background: "#fafafa", outline: "none", boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor = "#3b82f6"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>

            {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626" }}>{error}</div>}

            <button type="submit" disabled={loading} style={{ marginTop: 4, background: loading ? "#93c5fd" : "#1e40af", color: "#fff", border: "none", borderRadius: 10, padding: "13px", fontSize: 15, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div style={{ marginTop: 24, padding: "14px", background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}>
            <p style={{ fontSize: 11, color: "#94a3b8", margin: "0 0 4px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{role} access</p>
            <p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6 }}>{descriptions[role]}</p>
          </div>

          <div style={{ textAlign: "center", marginTop: 24 }}>
            <button onClick={onBack} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>← Back to home</button>
          </div>
        </div>
      </div>
    </main>
  );
}

// ══════════════════════════════════════════════════════
// DASHBOARD SHELL (shared nav for all roles)
// ══════════════════════════════════════════════════════
function DashNav({ user, onLogout, unread }) {
  return (
    <nav style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 2rem", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#1e40af,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>{Icons.calendar}</div>
        <span style={{ fontWeight: 600, fontSize: 15, color: "#0f172a" }}>MakeupSession<span style={{ color: "#3b82f6" }}>AUI</span></span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ position: "relative", color: "#64748b" }}>
          {Icons.bell}
          {unread > 0 && <div style={{ position: "absolute", top: -4, right: -4, width: 16, height: 16, borderRadius: "50%", background: "#dc2626", color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{unread}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#3b82f6" }}>{Icons.user}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a" }}>{user.full_name}</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{user.role_name}</div>
          </div>
        </div>
        <button onClick={onLogout} style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: "#64748b", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontFamily: "inherit" }}>
          {Icons.logout} <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

// ── SESSION CARD (reusable) ──
function SessionCard({ s, actions }) {
  const room = s.room_number ? `${s.building} · ${s.room_number}` : "Online";
  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "20px 24px", transition: "box-shadow 0.2s", marginBottom: 12 }}
      onMouseOver={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(15,23,42,0.05)"}
      onMouseOut={e => e.currentTarget.style.boxShadow = "none"}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a" }}>{s.course_code}-{s.section_number}</div>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{s.course_title}</div>
        </div>
        <StatusBadge status={s.status} />
      </div>
      <div style={{ display: "flex", gap: 20, fontSize: 13, color: "#475569", flexWrap: "wrap" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>{Icons.clock} {fmtDate(s.start_datetime)}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>{Icons.user} {s.proposer_name}</span>
        <span>{s.delivery_mode} · {room}</span>
      </div>
      {s.meeting_link && <div style={{ marginTop: 8, fontSize: 12, color: "#3b82f6", wordBreak: "break-all" }}>{s.meeting_link}</div>}
      {actions && <div style={{ marginTop: 14, display: "flex", gap: 8 }}>{actions}</div>}
    </div>
  );
}

// ══════════════════════════════════════════════════════
// STUDENT DASHBOARD
// ══════════════════════════════════════════════════════
function StudentDashboard({ user, onLogout }) {
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [tab, setTab] = useState("sessions");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [sData, nData, uData] = await Promise.all([
        api("/sessions"), api("/notifications"), api("/notifications/unread/count")
      ]);
      setSessions(sData.sessions);
      setNotifications(nData.notifications);
      setUnread(uData.unread);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function handleConfirm(sessionId, response) {
    try {
      await api(`/sessions/${sessionId}/confirm`, { method: "POST", body: JSON.stringify({ response }) });
      loadData();
    } catch (err) { alert(err.message); }
  }

  async function markRead(id) {
    try {
      await api(`/notifications/${id}/read`, { method: "PATCH" });
      loadData();
    } catch (err) { console.error(err); }
  }

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", color: "#94a3b8" }}>Loading…</div>;

  return (
    <div>
      <DashNav user={user} onLogout={onLogout} unread={unread} />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 2rem" }}>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#0f172a", margin: "0 0 8px", fontWeight: 700 }}>Welcome, {user.full_name.split(" ")[0]}</h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 28px" }}>{user.email}</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {["sessions", "notifications"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 20px", borderRadius: 8, border: "none", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", background: tab === t ? "#1e40af" : "#f1f5f9", color: tab === t ? "#fff" : "#64748b", transition: "all 0.15s" }}>
              {t === "sessions" ? "My Sessions" : `Notifications${unread > 0 ? ` (${unread})` : ""}`}
            </button>
          ))}
        </div>

        {tab === "sessions" && (
          sessions.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No sessions found.</p> :
          sessions.filter(s => s.status === "APPROVED" || s.status === "PENDING").map(s => (
            <SessionCard key={s.makeup_session_id} s={s} actions={
              s.status === "APPROVED" ? <>
                <button onClick={() => handleConfirm(s.makeup_session_id, "CONFIRMED")} style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>{Icons.check} Confirm</button>
                <button onClick={() => handleConfirm(s.makeup_session_id, "DECLINED")} style={{ background: "#fff", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 8, padding: "8px 16px", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>{Icons.x} Decline</button>
              </> : null
            } />
          ))
        )}

        {tab === "notifications" && (
          notifications.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No notifications.</p> :
          notifications.map(n => (
            <div key={n.notification_id} onClick={() => !n.read_at && markRead(n.notification_id)}
              style={{ background: n.read_at ? "#fff" : "#eff6ff", border: `1px solid ${n.read_at ? "#e2e8f0" : "#bfdbfe"}`, borderRadius: 12, padding: "16px 20px", marginBottom: 10, cursor: n.read_at ? "default" : "pointer", transition: "all 0.15s" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#3b82f6", letterSpacing: "0.3px" }}>{n.notification_type.replace(/_/g, " ")}</span>
                <span style={{ fontSize: 11, color: "#94a3b8" }}>{fmtDate(n.created_at)}</span>
              </div>
              <p style={{ fontSize: 13, color: "#374151", margin: 0, lineHeight: 1.6 }}>{n.message}</p>
              {!n.read_at && <span style={{ fontSize: 11, color: "#3b82f6", marginTop: 6, display: "inline-block" }}>Click to mark as read</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// INSTRUCTOR DASHBOARD
// ══════════════════════════════════════════════════════
function InstructorDashboard({ user, onLogout }) {
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [tab, setTab] = useState("sessions");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state
  const [form, setForm] = useState({ section_id: "", delivery_mode_id: "1", room_id: "", meeting_link: "", start_datetime: "", end_datetime: "" });
  const [formError, setFormError] = useState("");

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [sData, nData, uData] = await Promise.all([
        api("/sessions"), api("/notifications"), api("/notifications/unread/count")
      ]);
      setSessions(sData.sessions.filter(s => s.proposer_name === user.full_name));
      setNotifications(nData.notifications);
      setUnread(uData.unread);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function handlePropose(e) {
    e.preventDefault();
    setFormError("");
    try {
      await api("/sessions", {
        method: "POST",
        body: JSON.stringify({
          section_id: parseInt(form.section_id),
          delivery_mode_id: parseInt(form.delivery_mode_id),
          room_id: form.room_id ? parseInt(form.room_id) : null,
          meeting_link: form.meeting_link || null,
          start_datetime: form.start_datetime,
          end_datetime: form.end_datetime,
        }),
      });
      setShowForm(false);
      setForm({ section_id: "", delivery_mode_id: "1", room_id: "", meeting_link: "", start_datetime: "", end_datetime: "" });
      loadData();
    } catch (err) { setFormError(err.message); }
  }

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", color: "#94a3b8" }}>Loading…</div>;

  const pending = sessions.filter(s => s.status === "PENDING").length;
  const approved = sessions.filter(s => s.status === "APPROVED").length;

  return (
    <div>
      <DashNav user={user} onLogout={onLogout} unread={unread} />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#0f172a", margin: "0 0 8px", fontWeight: 700 }}>Instructor Dashboard</h1>
            <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>{user.full_name} · {user.email}</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
            {Icons.plus} Propose Session
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total Sessions", value: sessions.length, color: "#3b82f6" },
            { label: "Pending Review", value: pending, color: "#d97706" },
            { label: "Approved", value: approved, color: "#16a34a" },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: s.color, fontFamily: "'Fraunces', serif" }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Propose form */}
        {showForm && (
          <div style={{ background: "#fff", border: "1px solid #bfdbfe", borderRadius: 14, padding: "24px", marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", margin: "0 0 16px" }}>New Session Proposal</h3>
            <form onSubmit={handlePropose} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <input placeholder="Section ID (e.g. 1002)" value={form.section_id} onChange={e => setForm({ ...form, section_id: e.target.value })}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
              <select value={form.delivery_mode_id} onChange={e => setForm({ ...form, delivery_mode_id: e.target.value })}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, fontFamily: "inherit", background: "#fff" }}>
                <option value="1">In-Person</option>
                <option value="2">Online</option>
                <option value="3">Hybrid</option>
              </select>
              <input placeholder="Room ID (e.g. 501)" value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
              <input placeholder="Meeting link (if online)" value={form.meeting_link} onChange={e => setForm({ ...form, meeting_link: e.target.value })}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
              <input type="datetime-local" value={form.start_datetime} onChange={e => setForm({ ...form, start_datetime: e.target.value })}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
              <input type="datetime-local" value={form.end_datetime} onChange={e => setForm({ ...form, end_datetime: e.target.value })}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
              <div style={{ gridColumn: "1 / -1" }}>
                {formError && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px", fontSize: 12, color: "#dc2626", marginBottom: 10 }}>{formError}</div>}
                <button type="submit" style={{ background: "#1e40af", color: "#fff", border: "none", borderRadius: 8, padding: "11px 24px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Submit Proposal</button>
              </div>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {["sessions", "notifications"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 20px", borderRadius: 8, border: "none", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", background: tab === t ? "#1e40af" : "#f1f5f9", color: tab === t ? "#fff" : "#64748b" }}>
              {t === "sessions" ? "My Proposals" : `Notifications${unread > 0 ? ` (${unread})` : ""}`}
            </button>
          ))}
        </div>

        {tab === "sessions" && (
          sessions.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No sessions proposed yet.</p> :
          sessions.map(s => <SessionCard key={s.makeup_session_id} s={s} />)
        )}

        {tab === "notifications" && (
          notifications.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No notifications.</p> :
          notifications.map(n => (
            <div key={n.notification_id} style={{ background: n.read_at ? "#fff" : "#eff6ff", border: `1px solid ${n.read_at ? "#e2e8f0" : "#bfdbfe"}`, borderRadius: 12, padding: "16px 20px", marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#3b82f6" }}>{n.notification_type.replace(/_/g, " ")}</span>
                <span style={{ fontSize: 11, color: "#94a3b8" }}>{fmtDate(n.created_at)}</span>
              </div>
              <p style={{ fontSize: 13, color: "#374151", margin: 0, lineHeight: 1.6 }}>{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ══════════════════════════════════════════════════════
function AdminDashboard({ user, onLogout }) {
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [tab, setTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState({});

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [sData, nData, uData] = await Promise.all([
        api("/sessions"), api("/notifications"), api("/notifications/unread/count")
      ]);
      setSessions(sData.sessions);
      setNotifications(nData.notifications);
      setUnread(uData.unread);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function handleDecision(sessionId, decision) {
    try {
      await api(`/sessions/${sessionId}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ decision, decision_comment: comment[sessionId] || null }),
      });
      setComment(c => ({ ...c, [sessionId]: "" }));
      loadData();
    } catch (err) { alert(err.message); }
  }

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", color: "#94a3b8" }}>Loading…</div>;

  const pending = sessions.filter(s => s.status === "PENDING");
  const decided = sessions.filter(s => s.status !== "PENDING");

  return (
    <div>
      <DashNav user={user} onLogout={onLogout} unread={unread} />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 2rem" }}>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, color: "#0f172a", margin: "0 0 8px", fontWeight: 700 }}>Admin Dashboard</h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 28px" }}>{user.full_name} · {user.email}</p>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total", value: sessions.length, color: "#3b82f6" },
            { label: "Pending", value: pending.length, color: "#d97706" },
            { label: "Approved", value: sessions.filter(s => s.status === "APPROVED").length, color: "#16a34a" },
            { label: "Rejected", value: sessions.filter(s => s.status === "REJECTED").length, color: "#dc2626" },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: s.color, fontFamily: "'Fraunces', serif" }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {["pending", "all", "notifications"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 20px", borderRadius: 8, border: "none", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", background: tab === t ? "#1e40af" : "#f1f5f9", color: tab === t ? "#fff" : "#64748b" }}>
              {t === "pending" ? `Pending Review (${pending.length})` : t === "all" ? "All Sessions" : `Notifications${unread > 0 ? ` (${unread})` : ""}`}
            </button>
          ))}
        </div>

        {tab === "pending" && (
          pending.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No pending sessions to review.</p> :
          pending.map(s => (
            <SessionCard key={s.makeup_session_id} s={s} actions={
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
                <input placeholder="Optional comment (e.g. reason for rejection)" value={comment[s.makeup_session_id] || ""}
                  onChange={e => setComment(c => ({ ...c, [s.makeup_session_id]: e.target.value }))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => handleDecision(s.makeup_session_id, "APPROVED")} style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>{Icons.check} Approve</button>
                  <button onClick={() => handleDecision(s.makeup_session_id, "REJECTED")} style={{ background: "#fff", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 8, padding: "9px 18px", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>{Icons.x} Reject</button>
                  <button onClick={() => handleDecision(s.makeup_session_id, "CANCELLED")} style={{ background: "#fff", color: "#64748b", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 18px", fontSize: 12, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
                </div>
              </div>
            } />
          ))
        )}

        {tab === "all" && (
          decided.length === 0 && pending.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No sessions found.</p> :
          sessions.map(s => <SessionCard key={s.makeup_session_id} s={s} />)
        )}

        {tab === "notifications" && (
          notifications.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No notifications.</p> :
          notifications.map(n => (
            <div key={n.notification_id} style={{ background: n.read_at ? "#fff" : "#eff6ff", border: `1px solid ${n.read_at ? "#e2e8f0" : "#bfdbfe"}`, borderRadius: 12, padding: "16px 20px", marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: "#3b82f6" }}>{n.notification_type.replace(/_/g, " ")}</span>
                <span style={{ fontSize: 11, color: "#94a3b8" }}>{fmtDate(n.created_at)}</span>
              </div>
              <p style={{ fontSize: 13, color: "#374151", margin: 0, lineHeight: 1.6 }}>{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
