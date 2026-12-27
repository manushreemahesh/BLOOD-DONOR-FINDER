import React, { useState, useContext } from "react";
import { getDocs, collection, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import emailjs from "emailjs-com";
import { TranslationContext } from "../App";
import "../styles.css";

function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI/180) *
    Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function RequestBlood() {
  const { t } = useContext(TranslationContext);

  const [blood, setBlood] = useState("");
  const [hospital, setHospital] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [requesterPhone, setRequesterPhone] = useState("");
  const [urgency, setUrgency] = useState("Normal");
  const [busy, setBusy] = useState(false);
  const [top5, setTop5] = useState([]);
  const [status, setStatus] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);
  const [notifyMethod, setNotifyMethod] = useState("email");

  async function useLocation() {
    if (!navigator.geolocation) {
      alert(t("request.geoNotSupported"));
      return;
    }

    setBusy(true);
    setStatus(t("request.detecting"));

    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, {
          enableHighAccuracy: true,
          timeout: 15000
        })
      );

      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      setCurrentLocation({ lat, lon });
      setStatus(t("request.locationSuccess"));

      // Fill hospital with readable address
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );
      const data = await response.json();
      if (data && data.display_name) {
        setHospital(data.display_name.split(",").slice(0,3).join(","));
      }
    } catch {
      alert(t("request.locationError"));
    }

    setBusy(false);
  }

  async function alertDonors() {
    if (!blood) {
      alert(t("request.chooseBlood"));
      return;
    }

    if (!hospital) {
      alert(t("request.enterHospital"));
      return;
    }

    setBusy(true);
    setStatus(t("request.findingDonors"));

    let reqLat, reqLon;

    if (currentLocation) {
      reqLat = currentLocation.lat;
      reqLon = currentLocation.lon;
    } else {
      setStatus(t("request.gettingYourLocation"));
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, {
            enableHighAccuracy: true,
            timeout: 15000
          })
        );

        reqLat = pos.coords.latitude;
        reqLon = pos.coords.longitude;
      } catch {
        alert(t("request.locationFail"));
        setBusy(false);
        return;
      }
    }

    // Load donors
    setStatus(t("request.fetchingFromDB"));

    const donorSnap = await getDocs(collection(db, "donors"));
    const donors = donorSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    if (!donors.length) {
      alert(t("request.noDonorsDB"));
      setBusy(false);
      return;
    }

    // Location checking
    setStatus(t("request.checkingLocations"));

    const live = [];

    for (const donor of donors) {
      let lat = null;
      let lon = null;

      if (donor.phone) {
        const phone = String(donor.phone).replace(/\D/g, "");
        const locDoc = await getDoc(doc(db, "donorLocations", phone));
        if (locDoc.exists()) {
          const loc = locDoc.data();
          lat = parseFloat(loc.lat);
          lon = parseFloat(loc.lon);
        }
      }

      if ((!lat || isNaN(lat)) && donor.lat && donor.lon) {
        lat = parseFloat(donor.lat);
        lon = parseFloat(donor.lon);
      }

      if (!lat || !lon || isNaN(lat) || isNaN(lon)) continue;

      live.push({
        ...donor,
        lat,
        lon,
        bloodGroup: donor.bloodGroup || donor.blood
      });
    }

    if (!live.length) {
      alert(t("request.noLive"));
      setBusy(false);
      return;
    }

    // Filter by blood group
    const matching = live.filter(d => (d.bloodGroup) === blood);

    if (!matching.length) {
      alert(
        t("request.noMatch").replace("{{blood}}", blood)
      );
      setBusy(false);
      return;
    }

    const nearest = matching
      .map(d => ({
        ...d,
        distance: distanceKm(reqLat, reqLon, d.lat, d.lon)
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);

    setTop5(nearest);
    setStatus("");

    if (notifyMethod === "email") {
      let sent = 0;
      let failed = 0;

      setStatus(t("request.sendingEmails"));

      for (const d of nearest) {
        if (!d.email) {
          failed++;
          continue;
        }

        try {
          await emailjs.send(
            "service_uc9sn1h",
            "template_os7gsjw",
            {
              donor_name: d.name,
              donor_email: d.email,
              donor_blood: d.bloodGroup,
              hospital,
              requester_name: requesterName || t("request.patient"),
              requester_phone: requesterPhone || "N/A",
              urgency,
              maps_link: `https://maps.google.com/?q=${reqLat},${reqLon}`
            },
            "5tTBB0PIRF41vw42m"
          );
          sent++;
        } catch {
          failed++;
        }
      }

      alert(
        t("request.emailSummary")
          .replace("{{count}}", nearest.length)
          .replace("{{sent}}", sent)
          .replace("{{failed}}", failed)
      );
    } else {
      alert(
        t("request.manualSummary")
          .replace("{{count}}", nearest.length)
      );
    }

    setBusy(false);
  }

  return (
    <div style={{ marginTop: 8 }}>
      
      <div className="hero slide-up" style={{ backgroundImage: `url(${new URL("../assests/request_bg.png", import.meta.url)})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        
        <h2 style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <img src={new URL("../assests/bloodlogo.png", import.meta.url)} alt="logo" style={{ width:36 }} />
          <span style={{ color: "#fff" }}>{t("request.title")}</span>
        </h2>

        <p className="small" style={{ color: "#fff" }}>
          {t("request.subtitle")}
        </p>

        {/* Inputs */}
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          
          <div style={{ display: "flex", gap: 10 }}>
            <input
              className="input-white"
              placeholder={t("request.requesterName")}
              value={requesterName}
              onChange={e => setRequesterName(e.target.value)}
            />

            <input
              className="input-white"
              placeholder={t("request.requesterPhone")}
              value={requesterPhone}
              onChange={e => setRequesterPhone(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <select
              className="select-white"
              value={blood}
              onChange={e => setBlood(e.target.value)}
              style={{ width: 220 }}
            >
              <option value="">{t("request.selectBlood")}</option>
              <option>A+</option><option>A-</option>
              <option>B+</option><option>B-</option>
              <option>AB+</option><option>AB-</option>
              <option>O+</option><option>O-</option>
            </select>

            <select
              className="select-white"
              value={urgency}
              onChange={e => setUrgency(e.target.value)}
              style={{ width: 150 }}
            >
              <option>Normal</option>
              <option>Urgent</option>
              <option>Critical</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <input
              className="input-white"
              placeholder={t("request.hospital")}
              value={hospital}
              onChange={e => setHospital(e.target.value)}
            />

            <button className="btn-outline" onClick={useLocation}>
              📍 {currentLocation ? t("request.update") : t("request.detect")}
            </button>
          </div>

          {/* Notify Method */}
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ color: "#fff", fontWeight: 700 }}>
              {t("request.notifyVia")}
            </span>

            <label style={{ color: "#fff" }}>
              <input
                type="radio"
                checked={notifyMethod === "email"}
                onChange={() => setNotifyMethod("email")}
              />
              {t("request.email")}
            </label>

            <label style={{ color: "#fff" }}>
              <input
                type="radio"
                checked={notifyMethod === "manual"}
                onChange={() => setNotifyMethod("manual")}
              />
              {t("request.manual")}
            </label>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-red" onClick={alertDonors} disabled={busy}>
              {busy ? t("request.processing") : t("request.findDonors")}
            </button>

            <button className="btn-outline" onClick={() => setTop5([])}>
              {t("request.clear")}
            </button>
          </div>

          {/* Status Text */}
          {status && (
            <div style={{
              background: "rgba(255,255,255,0.2)",
              padding: 10,
              borderRadius: 8,
              color: "#fff"
            }}>
              {status}
            </div>
          )}

          {currentLocation && (
            <div style={{ color: "#90EE90", fontSize: 12 }}>
              ✓ {t("request.location")}: {currentLocation.lat.toFixed(4)}, {currentLocation.lon.toFixed(4)}
            </div>
          )}

        </div>
      </div>

      {/* Nearest Donors */}
      {top5.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ color: "#fff" }}>
            📍 {t("request.nearest").replace("{{count}}", top5.length)}
          </h3>

          {top5.map((d, idx) => (
            <div key={idx} className="donor-result slide-up">
              
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #ff2b3a, #b20009)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 18
                }}>
                  {d.name.split(" ").map(s => s[0]).join("").toUpperCase()}
                </div>

                <div>
                  <strong>{d.name}</strong>
                  <div className="small">
                    {t("request.blood")}: {d.bloodGroup} • {d.distance.toFixed(1)} km
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                
                <a
                  className="btn-outline"
                  href={`sms:${d.phone}?body=${encodeURIComponent(
                    t("request.sms")
                      .replace("{{blood}}", blood)
                      .replace("{{hospital}}", hospital)
                  )}`}
                >
                  💬 SMS
                </a>

                <a className="btn-outline" href={`tel:${d.phone}`}>
                  📞 {t("request.call")}
                </a>

                <button
                  className="btn-red"
                  onClick={() => {
                    const waText = t("request.whatsapp")
                      .replace("{{blood}}", blood)
                      .replace("{{hospital}}", hospital)
                      .replace("{{requester}}", requesterName)
                      .replace("{{urgency}}", urgency);

                    window.open(
                      `https://wa.me/${d.phone}?text=${encodeURIComponent(waText)}`,
                      "_blank"
                    );
                  }}
                >
                  💚 WhatsApp
                </button>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
