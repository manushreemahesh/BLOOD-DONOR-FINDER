import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { TranslationContext } from "../App";
import "../styles.css";

function initials(name) {
  if (!name) return "?";
  return name.split(" ").map(s => s[0]).slice(0,2).join("").toUpperCase();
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

export default function DonorProfile() {
  const { t } = useContext(TranslationContext);
  const { id } = useParams();
  const nav = useNavigate();

  const [donor, setDonor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      
      try {
        const ref = doc(db, "donors", id);
        const snap = await getDoc(ref);
        
        if (snap.exists()) {
          const data = snap.data();
          const donorData = { 
            id: snap.id, 
            ...data,
            blood: data.bloodGroup || data.blood 
          };
          console.log("✅ Final donor object:", donorData);
          setDonor(donorData);
        } else {
          console.log("❌ No donor found with ID:", id);
          setError("Donor not found in database");
        }
      } catch (e) {
        console.error("❌ Error loading donor:", e);
        console.error("❌ Error details:", e.message);
        setError(`Failed to load donor: ${e.message}`);
      }
      
      setLoading(false);
    }
    
    if (id) {
      load();
    } else {
      console.log("❌ No ID provided in URL params");
      setError("No donor ID provided");
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="fade-in" style={{ marginTop: 28 }}>
        <div className="card" style={{ textAlign: "center", padding: 48 }}>
          <div className="spin" style={{ fontSize: 42, marginBottom: 16 }}>🔄</div>
          <p style={{ color: "var(--text)", fontSize: 18 }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !donor) {
    return (
      <div className="fade-in" style={{ marginTop: 28 }}>
        <div className="card" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>❌</div>
          <h2 style={{ color: "var(--text)", marginBottom: 16 }}>
            Donor Not Found
          </h2>
          <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: 8, fontSize: 14 }}>
            {error || "The donor profile you're looking for doesn't exist."}
          </p>
          <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 24, fontSize: 12 }}>
            Donor ID: {id || "Not provided"}
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-outline" onClick={() => nav(-1)}>
              ← Go Back
            </button>
            <button className="btn-red" onClick={() => nav('/find')}>
              🔍 Find Donors
            </button>
          </div>
          <div style={{ 
            marginTop: 24, 
            padding: 16, 
            background: "rgba(255,255,255,0.05)",
            borderRadius: 8,
            fontSize: 12,
            color: "rgba(255,255,255,0.6)",
            textAlign: "left"
          }}>
            <strong>Debug Info:</strong>
            <br />• Check browser console for detailed logs
            <br />• Verify donor exists in Firebase
            <br />• Confirm URL format: /donor/[id]
          </div>
        </div>
      </div>
    );
  }

  const callPhone = () => {
    if (!donor.phone) return alert("No phone number available");
    window.location.href = `tel:${donor.phone}`;
  };

  const sms = () => {
    if (!donor.phone) return alert("No phone number available");
    const body = `Hi ${donor.name}, I urgently need ${donor.blood} blood. Can you help?`;
    window.location.href = `sms:${donor.phone}?body=${encodeURIComponent(body)}`;
  };

  const wa = () => {
    if (!donor.phone) return alert("No phone number available");
    const body = `Hi ${donor.name}, I urgently need ${donor.blood} blood. Can you help?`;
    window.open(
      `https://wa.me/${donor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(body)}`,
      "_blank"
    );
  };

  const sendEmail = () => {
    if (!donor.email) return alert("No email available");
    const subject = `Blood Donation Request - ${donor.blood}`;
    const body = `Hi ${donor.name},\n\nI hope this message finds you well. I am reaching out because I urgently need ${donor.blood} blood donation.\n\nWould you be available to help?\n\nThank you!`;
    window.location.href = `mailto:${donor.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const shareProfile = () => {
    const url = window.location.href;
    const text = `${donor.name} - ${donor.blood} Blood Donor`;
    
    if (navigator.share) {
      navigator.share({ title: text, text: text, url: url })
        .catch(err => console.log(err));
    } else {
      navigator.clipboard.writeText(url);
      alert("Profile link copied to clipboard!");
    }
  };

  return (
    <div className="fade-in" style={{ marginTop: 28 }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Back Button */}
        <button 
          className="btn-outline" 
          onClick={() => nav(-1)}
          style={{ marginBottom: 20 }}
        >
          ← Back
        </button>

        {/* Profile Card */}
        <div className="card slide-up" style={{ padding: 32 }}>
          {/* Header Section */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: 32 }}>
            <div style={{
              width: 120,
              height: 120,
              borderRadius: 30,
              background: `linear-gradient(135deg, ${getBloodColor(donor.blood)}, #b30000)`,
              color: "#fff",
              fontSize: 42,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
              marginBottom: 20
            }}>
              {initials(donor.name)}
            </div>

            <h1 style={{ 
              fontSize: 32, 
              fontWeight: 900, 
              color: "var(--text)", 
              margin: "0 0 12px 0" 
            }}>
              {donor.name}
            </h1>

            <div style={{
              background: getBloodColor(donor.blood),
              color: "#fff",
              fontSize: 18,
              fontWeight: 900,
              padding: "8px 24px",
              borderRadius: 12,
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
            }}>
              🩸 {donor.blood}
            </div>

            {donor.availableForDonation !== false && (
              <div style={{ 
                marginTop: 12, 
                padding: "6px 16px", 
                background: "rgba(34, 197, 94, 0.2)", 
                border: "1px solid rgba(34, 197, 94, 0.4)",
                borderRadius: 8,
                color: "#4ade80",
                fontSize: 14,
                fontWeight: 700
              }}>
                ✅ Available for Donation
              </div>
            )}
          </div>

          {/* Info Grid */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", 
            gap: 16,
            marginBottom: 24
          }}>
            {/* Age */}
            {donor.age && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: 16
              }}>
                <div style={{ color: "var(--text)", fontSize: 13, marginBottom: 6 }}>👤 Age</div>
                <div style={{ color: "var(--text)", fontSize: 18, fontWeight: 700 }}>{donor.age ? `${donor.age} years` : "Age not available"}</div>
              </div>
            )}

            {/* Phone */}
            {donor.phone && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: 16
              }}>
                <div style={{ color: "var(--text)", fontSize: 13, marginBottom: 6 }}>📞 Phone</div>
                <div style={{ color: "var(--text)", fontSize: 18, fontWeight: 700 }}>{donor.phone || "Phone not available"}</div>
              </div>
            )}

            {/* Email */}
            {donor.email && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: 16
              }}>
                <div style={{ color: "var(--text)", fontSize: 13, marginBottom: 6 }}>📧 Email</div>
                <div style={{ 
                  color: "var(--text)", 
                  fontSize: 16, 
                  fontWeight: 700,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                }}>
                  {donor.email || "Email not provided"}
                </div>
              </div>
            )}

            {/* Location */}
            {donor.location && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: 16
              }}>
                <div style={{ color: "var(--text)", fontSize: 13, marginBottom: 6 }}>📍 Location</div>
                <div style={{ color: "var(--text)", fontSize: 16, fontWeight: 700 }}>{donor.location || donor.city || "Location not available"}</div>
              </div>
            )}

            {/* Last Donation */}
            {donor.lastDonation && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: 16
              }}>
                <div style={{ color: "var(--text)", fontSize: 13, marginBottom: 6 }}>🗓️ Last Donation</div>
                <div style={{ color: "var(--text)", fontSize: 16, fontWeight: 700 }}>{donor.lastDonation || "No record"}</div>
              </div>
            )}

            {/* Gender */}
            {donor.gender && (
              <div style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
                padding: 16
              }}>
                <div style={{ color: "var(--text)", fontSize: 13, marginBottom: 6 }}>
                  {donor.gender === 'Male' ? '👨' : donor.gender === 'Female' ? '👩' : '👤'} Gender
                </div>
                <div style={{ color: "var(--text)", fontSize: 16, fontWeight: 700 }}>{donor.gender || "Gender not specified"}</div>
              </div>
            )}
          </div>

          {/* Contact Actions */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ color: "var(--text)", fontSize: 18, fontWeight: 900, marginBottom: 16 }}>
              📱 Contact Options
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
              <button 
                className="btn-red" 
                onClick={callPhone}
                disabled={!donor.phone}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                📞 Call
              </button>
              <button 
                className="btn-red" 
                onClick={sms}
                disabled={!donor.phone}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                💬 SMS
              </button>
              <button 
                className="btn-red" 
                onClick={wa}
                disabled={!donor.phone}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                📱 WhatsApp
              </button>
              <button 
                className="btn-red" 
                onClick={sendEmail}
                disabled={!donor.email}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                📧 Email
              </button>
            </div>
          </div>

          {/* Additional Actions */}
          <div>
            <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 900, marginBottom: 16 }}>
              ⚡ Quick Actions
            </h3>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button 
                className="btn-outline" 
                onClick={shareProfile}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                🔗 Share Profile
              </button>
              <button 
                className="btn-outline" 
                onClick={() => nav('/request')}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                🩸 Request Blood
              </button>
              <button 
                className="btn-outline" 
                onClick={() => nav('/find')}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                🔍 Find More Donors
              </button>
            </div>
          </div>

          {/* Notes Section */}
          {donor.notes && (
            <div style={{ 
              marginTop: 24,
              padding: 16,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12
            }}>
              <h4 style={{ color: "#fff", fontSize: 16, fontWeight: 900, marginBottom: 8 }}>
                📝 Additional Notes
              </h4>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, lineHeight: 1.6 }}>
                {donor.notes}
              </p>
            </div>
          )}
        </div>

        {/* Emergency Notice */}
        <div className="card" style={{ 
          marginTop: 20, 
          padding: 20,
          background: "rgba(239, 68, 68, 0.1)",
          border: "1px solid rgba(239, 68, 68, 0.3)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 32 }}>🚨</div>
            <div>
              <h4 style={{ color: "#ef4444", fontSize: 16, fontWeight: 900, margin: "0 0 4px 0" }}>
                Emergency Blood Request
              </h4>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, margin: 0 }}>
                Please be respectful and only contact donors for genuine emergencies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}