import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { FaHeartbeat, FaHospital, FaHandsHelping } from "react-icons/fa";
import { TranslationContext } from "../App";
import "../styles.css";

export default function Home() {
  const { t } = useContext(TranslationContext);

  const features = [
    {
      icon: <FaHeartbeat style={{ fontSize: 32, color: "var(--primary)" }} />,
      title: t("home.card1_title"),
      desc: t("home.card1_desc"),
    },
    {
      icon: <FaHospital style={{ fontSize: 32, color: "var(--primary)" }} />,
      title: t("home.card2_title"),
      desc: t("home.card2_desc"),
    },
    {
      icon: <FaHandsHelping style={{ fontSize: 32, color: "var(--primary)" }} />,
      title: t("home.card3_title"),
      desc: t("home.card3_desc"),
    },
  ];

  return (
    <div className="fade-in">
      {/* ── Hero Section ── */}
      <div className="hero" style={{ maxWidth: 980, margin: "0 auto" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: 12 }}>
          {t("home.title")}
        </h1>
        <p style={{ 
          fontSize: "1.1rem", 
          color: "var(--text-muted)", 
          maxWidth: 640, 
          margin: "0 auto 28px auto",
          lineHeight: 1.7 
        }}>
          {t("home.subtitle")}
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="btn-primary" to="/find" style={{ padding: "12px 28px", fontSize: "1rem" }}>
            {t("home.findDonor")}
          </Link>
          <Link className="btn-outline" to="/register" style={{ padding: "12px 28px", fontSize: "1rem" }}>
            {t("home.becomeDonor")}
          </Link>
        </div>
      </div>

      {/* ── Feature Cards ── */}
      <div style={{ 
        marginTop: 40, 
        display: "grid", 
        gap: 20, 
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" 
      }}>
        {features.map((item, i) => (
          <div className="card card-hover slide-up" key={i} style={{ 
            textAlign: "center",
            padding: 32,
            animationDelay: `${i * 0.1}s`
          }}>
            <div style={{ marginBottom: 16 }}>{item.icon}</div>
            <h3 style={{ marginBottom: 8 }}>{item.title}</h3>
            <p className="small" style={{ margin: 0 }}>{item.desc}</p>
          </div>
        ))}
      </div>

      {/* ── Quote ── */}
      <div style={{ textAlign: "center", marginTop: 48 }}>
        <p style={{ 
          fontWeight: 1000, 
          color: "var(--text-muted)", 
          fontSize: "1.05rem",
          fontStyle: "italic" 
        }}>
          {t("home.quote")}
        </p>
      </div>
    </div>
  );
}
