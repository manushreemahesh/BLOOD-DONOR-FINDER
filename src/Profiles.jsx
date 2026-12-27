import React, { useEffect, useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { collection, getDocs, query } from "firebase/firestore";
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

export default function Profiles() {
  const { t } = useContext(TranslationContext);
  const nav = useNavigate();

  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBlood, setSelectedBlood] = useState("");

  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  useEffect(() => {
    async function loadAllDonors() {
      setLoading(true);
      try {
        const q = query(collection(db, "donors"));
        const snap = await getDocs(q);
        const list = snap.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data(),
          blood: docSnap.data().bloodGroup || docSnap.data().blood
        }));
        setDonors(list);
      } catch (err) {
        console.error("Error loading profiles:", err);
      }
      setLoading(false);
    }
    loadAllDonors();
  }, []);

  const filtered = donors.filter(d => {
    const matchesSearch = !search.trim() || 
      (d.name && d.name.toLowerCase().includes(search.toLowerCase())) ||
      (d.location && d.location.toLowerCase().includes(search.toLowerCase())) ||
      (d.phone && d.phone.includes(search));

    const matchesBlood = !selectedBlood || (d.blood && d.blood.toUpperCase() === selectedBlood.toUpperCase());

    return matchesSearch && matchesBlood;
  });

  return (
    <div className="fade-in" style={{ marginTop: 28 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div className="card slide-up" style={{ padding: 24, marginBottom: 24 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "var(--text)", marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
            📋 <span>{t("profiles.title")}</span>
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 16 }}>
            Browse registered blood donors directory
          </p>
        </div>

        {/* Search & Filter bar */}
        <div className="card slide-up" style={{ padding: 20, marginBottom: 24 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div>
              <label style={{ display: "block", color: "#fff", fontWeight: 700, marginBottom: 6, fontSize: 14 }}>
                🔍 Search Donor / Location
              </label>
              <input
                className="input-white"
                placeholder="Search name, phone, city..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: "block", color: "#fff", fontWeight: 700, marginBottom: 6, fontSize: 14 }}>
                🩸 Blood Group
              </label>
              <select
                className="select-white"
                value={selectedBlood}
                onChange={e => setSelectedBlood(e.target.value)}
              >
                <option value="">All Blood Groups</option>
                {bloodTypes.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Profiles Grid */}
        {loading ? (
          <div className="card" style={{ textAlign: "center", padding: 48 }}>
            <div className="spin" style={{ fontSize: 42, marginBottom: 16 }}>🔄</div>
            <p style={{ color: "#fff", fontSize: 18 }}>{t("profiles.loading")}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 48 }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>👥</div>
            <h2 style={{ color: "#fff", marginBottom: 12 }}>No Profiles Found</h2>
            <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: 20 }}>
              Try adjusting your search filters or register as a new donor.
            </p>
            <Link className="btn-red" to="/register">
              🩸 Register as Donor
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {filtered.map((d, idx) => (
              <div
                key={d.id}
                className="card slide-up"
                style={{
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  animationDelay: `${(idx % 10) * 0.05}s`
                }}
                onClick={() => nav(`/profile/${d.id}`)}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                    <div style={{
                      width: 56,
                      height: 56,
                      borderRadius: 16,
                      background: `linear-gradient(135deg, ${getBloodColor(d.blood)}, #b30000)`,
                      color: "#fff",
                      fontSize: 20,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}>
                      {initials(d.name)}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 style={{
                        color: "var(--text)",
                        fontSize: 18,
                        fontWeight: 900,
                        margin: "0 0 4px 0",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}>
                        {d.name}
                      </h3>
                      <span style={{
                        background: getBloodColor(d.blood),
                        color: "#fff",
                        fontSize: 13,
                        fontWeight: 900,
                        padding: "3px 10px",
                        borderRadius: 6,
                        display: "inline-block"
                      }}>
                        🩸 {d.blood || "Group"}
                      </span>
                    </div>
                  </div>

                  <div style={{ color: "var(--text)", fontSize: 18, fontWeight: 900, margin: "0 0 4px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {d.phone && (
                      <div>📞 {d.phone}</div>
                    )}
                    {d.location && (
                      <div>📍 {d.location}</div>
                    )}
                    {d.lastDonation && (
                      <div>🗓️ Last: {d.lastDonation}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button
                    className="btn-red"
                    style={{ flex: 1 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      nav(`/profile/${d.id}`);
                    }}
                  >
                    {t("profiles.view")} →
                  </button>
                  <button
                    className="btn-outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      nav(`/request`);
                    }}
                  >
                    {t("profiles.request")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}