import React, { useState, useContext } from "react";
import { addDoc, collection, setDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import emailjs from "emailjs-com";
import { TranslationContext } from "../App";
import "../styles.css";
import { FaMapMarkerAlt } from "react-icons/fa";

export default function DonorRegister() {
  const { t } = useContext(TranslationContext);

  const [form, setForm] = useState({
    name: "",
    email: "",
    blood: "",
    phone: "",
    lastDonation: "",
    lat: "",
    lon: ""
  });

  const [locationStatus, setLocationStatus] = useState(""); // 'detecting' | 'success' | 'error'
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  async function useMyLocation() {
    if (!navigator.geolocation) {
      alert(t("register.locationError"));
      return;
    }

    setLocationStatus("detecting");
    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true })
      );
      const lat = pos.coords.latitude.toFixed(6);
      const lon = pos.coords.longitude.toFixed(6);
      update("lat", lat);
      update("lon", lon);
      setLocationStatus("success");
    } catch (err) {
      alert(t("register.locationError"));
      setLocationStatus("error");
    }
  }

  async function submit(e) {
    e.preventDefault();
    // validation
    if (form.lastDonation && (new Date() - new Date(form.lastDonation)) / (1000 * 60 * 60 * 24 * 30) < 6) {
      alert(t("register.cantRegister"));
      return;
    }
    if (!form.name || !form.blood || form.phone.length < 6) {
      alert(t("register.invalid"));
      return;
    }
    setIsSubmitting(true);
    try {
      const donorData = {
        name: form.name.trim(),
        email: form.email.trim(),
        bloodGroup: form.blood,
        phone: form.phone.trim(),
        lastDonation: form.lastDonation || null,
        lat: form.lat,
        lon: form.lon,
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, "donors"), donorData);
      if (form.phone.trim()) {
        await setDoc(
          doc(db, "donorLocations", form.phone.trim()),
          { phone: form.phone.trim(), lat: form.lat, lon: form.lon, lastUpdated: serverTimestamp() },
          { merge: true }
        );
      }
      alert(t("register.success"));
      setForm({ name: "", email: "", blood: "", phone: "", lastDonation: "", lat: "", lon: "" });
    } catch (err) {
      alert(t("register.error") + err.message);
    }
    setIsSubmitting(false);
    setLocationStatus("");
  }

  return (
    <div className="hero fade-in" style={{ maxWidth: 880, margin: "0 auto", marginTop: 24, backgroundImage: `url(${new URL("../assests/register_bg.png", import.meta.url)})`, backgroundSize: "cover", backgroundPosition: "center", padding: "var(--space-6) 0" }}>
      <div className="card slide-up" style={{ padding: 28 }}>
        <h2 style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <img src={new URL("../assests/bloodlogo.png", import.meta.url)} alt="logo" style={{ width: 36, height: 36 }} />
          <span>{t("register.title")}</span>
        </h2>
        <p className="small" style={{ marginBottom: 16 }}>{t("register.subtitle")}</p>
        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          {/* Name + Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="name">{t("register.name")}</label>
            <input
              id="name"
              className="input-white"
              placeholder={t("register.name")}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="email">{t("register.email")}</label>
            <input
              id="email"
              type="email"
              className="input-white"
              placeholder={t("register.email")}
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>
          {/* Blood + Phone */}
          <div className="form-group">
            <label className="form-label" htmlFor="blood">{t("register.bloodGroup")}</label>
            <select
              id="blood"
              className="select-white"
              value={form.blood}
              onChange={(e) => update("blood", e.target.value)}
              required
            >
              <option value="">{t("register.bloodGroup")}</option>
              {bloodTypes.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="phone">{t("register.phone")}</label>
            <input
              id="phone"
              type="tel"
              className="input-white"
              placeholder={t("register.phone")}
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              required
            />
          </div>
          {/* Last Donation */}
          <div className="form-group">
            <label className="form-label" htmlFor="lastDonation">{t("register.lastDonation")}</label>
            <input
              id="lastDonation"
              type="date"
              className="input-white"
              value={form.lastDonation}
              onChange={(e) => update("lastDonation", e.target.value)}
            />
          </div>
          {/* Location */}
          <div className="form-group" style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input className="input-white" placeholder={t("register.lat")} value={form.lat} readOnly style={{ flex: 1 }} />
            <input className="input-white" placeholder={t("register.lon")} value={form.lon} readOnly style={{ flex: 1 }} />
            <button
              type="button"
              className={`btn-outline ${locationStatus === "detecting" ? "btn-loading" : ""}`}
              onClick={useMyLocation}
              disabled={locationStatus === "detecting"}
              aria-label="Detect my location"
            >
              <FaMapMarkerAlt style={{ marginRight: 4 }} /> {t("register.useLocation")}
            </button>
          </div>
          {/* Buttons */}
          <div className="form-group" style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="btn-red" disabled={isSubmitting} style={{ flex: 1 }}>
              {isSubmitting ? t("register.registering") : t("register.register")}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setForm({ name: "", email: "", blood: "", phone: "", lastDonation: "", lat: "", lon: "" })}
              style={{ flex: 1 }}
            >
              {t("register.clear")}
            </button>
          </div>
          {/* Inline messages */}
          {locationStatus === "detecting" && (
            <div className="notice notice-info" role="status">{t("register.locationDetecting")}</div>
          )}
          {locationStatus === "error" && (
            <div className="notice notice-error" role="alert">{t("register.locationError")}</div>
          )}
        </form>
      </div>
    </div>
  );
}

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
