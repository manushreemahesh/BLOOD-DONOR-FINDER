import React, { useEffect, useState, useContext } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import { TranslationContext } from "../App";
import "../styles.css";

function initials(name) {
  if (!name) return "?";
  return name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();
}

function getBloodColor(blood) {
  const colors = {
    "A+": "#ef4444", "A-": "#dc2626",
    "B+": "#3b82f6", "B-": "#2563eb",
    "AB+": "#a855f7", "AB-": "#9333ea",
    "O+": "#22c55e", "O-": "#16a34a"
  };
  return colors[blood] || "#6b7280";
}

export default function AdminDashboard({ onLogout }) {
  const { t } = useContext(TranslationContext);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "donors"));
      setDonors(snap.docs.map(d => ({ 
        id: d.id, 
        ...d.data(), 
        blood: d.data().bloodGroup || d.data().blood 
      })));
    } catch (e) { 
      console.error(e); 
      alert("Failed to load donors");
    }
    setLoading(false);
  }

  async function remove(id) {
    if (!window.confirm("Are you sure you want to remove this donor?")) return;
    try {
      await deleteDoc(doc(db, "donors", id));
      setDonors(prev => prev.filter(x => x.id !== id));
      alert("Donor removed successfully");
    } catch (e) { 
      console.error(e); 
      alert("Remove failed"); 
    }
  }

  const filtered = donors.filter(d => 
    d.name?.toLowerCase().includes(query.toLowerCase()) || 
    (d.phone || "").includes(query) ||
    (d.blood || "").toLowerCase().includes(query.toLowerCase()) ||
    (d.email || "").toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fade-in" style={{ marginTop: 28 }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        {/* Header */}
        <div className="card slide-up" style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 32, fontWeight: 900, color: "#fff", display: "flex", alignItems: "center", gap: 12, margin: 0 }}>
                👥 Admin Dashboard
              </h1>
              <p style={{ color: "rgba(22, 21, 21, 0.8)", marginTop: 8 }}>Manage your donor registry</p>
            </div>
            <button 
              onClick={onLogout}
              className="btn-red"
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, marginBottom: 24 }}>
          <div className="card slide-up" style={{ padding: 24, background: "linear-gradient(135deg, rgba(239, 68, 68, 0.3), rgba(220, 38, 38, 0.3))" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ color: "rgba(63, 57, 57, 0.9)", fontSize: 14, fontWeight: 600 }}>Total Donors</p>
                <p style={{ fontSize: 42, fontWeight: 900, color: "#fff", marginTop: 8 }}>{donors.length}</p>
              </div>
              <div style={{ fontSize: 48, opacity: 0.5 }}>👥</div>
            </div>
          </div>
          
          <div className="card slide-up" style={{ padding: 24, background: "linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(37, 99, 235, 0.3))" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ color: "rgba(59, 52, 52, 0.9)", fontSize: 14, fontWeight: 600 }}>Filtered Results</p>
                <p style={{ fontSize: 42, fontWeight: 900, color: "#fff", marginTop: 8 }}>{filtered.length}</p>
              </div>
              <div style={{ fontSize: 48, opacity: 0.5 }}>🔍</div>
            </div>
          </div>

          <div className="card slide-up" style={{ padding: 24, background: "linear-gradient(135deg, rgba(34, 197, 94, 0.3), rgba(22, 163, 74, 0.3))" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ color: "rgba(49, 42, 42, 0.9)", fontSize: 14, fontWeight: 600 }}>Active Status</p>
                <p style={{ fontSize: 22, fontWeight: 900, color: "#443e3e", marginTop: 8 }}>All Systems OK</p>
              </div>
              <div style={{ width: 48, height: 48, background: "rgba(255,255,255,0.3)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="pulse" style={{ width: 12, height: 12, background: "#fff", borderRadius: "50%" }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="card slide-up" style={{ padding: 16, marginBottom: 24 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: 1, minWidth: 280 }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 20 }}>🔍</span>
              <input
                type="text"
                placeholder="Search by name, phone, blood type, or email..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 12px 12px 44px",
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: 12,
                  color: "#fff",
                  fontSize: 15,
                  outline: "none"
                }}
              />
            </div>
            <button
              onClick={load}
              disabled={loading}
              className="btn-red"
              style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 120 }}
            >
              <span className={loading ? "spin" : ""}>🔄</span>
              Refresh
            </button>
          </div>
        </div>

        {/* Donors List */}
        <div className="card slide-up" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: "#524747", marginBottom: 20 }}>Donor Registry</h2>
          
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 0", color: "#fff" }}>
              <span className="spin" style={{ fontSize: 32 }}>🔄</span>
              <span style={{ marginLeft: 12 }}>Loading donors...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "rgba(40, 34, 34, 0.7)" }}>
              <div style={{ fontSize: 48, margin: "0 auto 12px", opacity: 0.5 }}>👥</div>
              <p>No donors found</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
              {filtered.map(d => (
                <div 
                  key={d.id} 
                  className="donor-card"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 16,
                    padding: 20,
                    transition: "all 0.3s ease",
                    display: "flex",
                    flexDirection: "column"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                    <div 
                      style={{
                        width: 56,
                        height: 56,
                        background: "linear-gradient(135deg, #ef4444, #ec4899)",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#413838",
                        fontSize: 20,
                        fontWeight: 900,
                        flexShrink: 0
                      }}
                    >
                      {initials(d.name)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ 
                        fontWeight: 900, 
                        color: "#332c2c", 
                        fontSize: 18,
                        margin: "0 0 8px 0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}>
                        {d.name}
                      </h3>
                      <span 
                        style={{
                          background: getBloodColor(d.blood),
                          color: "#2f2828",
                          fontSize: 13,
                          fontWeight: 900,
                          padding: "4px 12px",
                          borderRadius: 6,
                          display: "inline-block"
                        }}
                      >
                        {d.blood}
                      </span>
                    </div>
                  </div>
                  
                  <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                    <button
                      onClick={() => window.open(`/profile/${d.id}`, '_blank')}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        padding: "10px 16px",
                        background: "rgba(59, 130, 246, 0.2)",
                        border: "1px solid rgba(59, 130, 246, 0.3)",
                        color: "#60a5fa",
                        borderRadius: 10,
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                    >
                      👁️ View
                    </button>
                    <button
                      onClick={() => remove(d.id)}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        padding: "10px 16px",
                        background: "rgba(239, 68, 68, 0.2)",
                        border: "1px solid rgba(239, 68, 68, 0.3)",
                        color: "#f87171",
                        borderRadius: 10,
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: "pointer",
                        transition: "all 0.2s"
                      }}
                    >
                      🗑️ Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}