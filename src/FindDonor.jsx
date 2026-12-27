import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "../firebase";
import { TranslationContext } from "../App";
import { haversine } from "../utils";
import { FaMapMarkerAlt, FaPhone, FaSearch } from "react-icons/fa";
import "../styles.css";

function initials(name) {
  if (!name) return "?";
  return name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();
}

export default function FindDonors() {
  const { t } = useContext(TranslationContext);
  const nav = useNavigate();

  const [donors, setDonors] = useState([]);
  const [filteredDonors, setFilteredDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);

  // Filters
  const [searchBlood, setSearchBlood] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [searchState, setSearchState] = useState("");
  const [searchRadius, setSearchRadius] = useState("");

  // Geolocation
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState(null); // { type: 'success'|'error', text: '' }

  const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  // Load donors from Firebase
  useEffect(() => {
    async function loadDonors() {
      try {
        const q = query(collection(db, "donors"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          blood: doc.data().bloodGroup || doc.data().blood
        }));
        setDonors(data);
      } catch (e) {
        console.error("Error loading donors:", e);
      }
      setLoading(false);
    }
    loadDonors();
  }, []);

  // Auto-dismiss location messages after 5s
  useEffect(() => {
    if (locationMessage) {
      const timer = setTimeout(() => setLocationMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [locationMessage]);

  // Handle "Use My Location" button — Bug Fix 1a
  function handleUseLocation() {
    if (!navigator.geolocation) {
      setLocationMessage({ type: "error", text: "Geolocation is not supported by your browser." });
      return;
    }

    setLocationLoading(true);
    setLocationMessage(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
        setLocationLoading(false);
        setLocationMessage({ type: "success", text: "📍 Location found — showing nearby donors" });
      },
      (err) => {
        setLocationLoading(false);
        let msg = "Unable to get your location.";
        switch (err.code) {
          case err.PERMISSION_DENIED:
            msg = "Location access was denied. Please enable location in your browser settings.";
            break;
          case err.POSITION_UNAVAILABLE:
            msg = "Location information is unavailable. Try again or enter location manually.";
            break;
          case err.TIMEOUT:
            msg = "Location request timed out. Please try again.";
            break;
        }
        setLocationMessage({ type: "error", text: msg });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // Search/filter handler
  function handleSearch() {
    let results = [...donors];

    if (searchBlood) {
      results = results.filter(d =>
        d.blood && d.blood.toLowerCase() === searchBlood.toLowerCase()
      );
    }

    if (searchCity.trim()) {
      results = results.filter(d =>
        (d.city && d.city.toLowerCase().includes(searchCity.toLowerCase().trim())) ||
        (d.location && d.location.toLowerCase().includes(searchCity.toLowerCase().trim()))
      );
    }

    if (searchState.trim()) {
      results = results.filter(d =>
        (d.state && d.state.toLowerCase().includes(searchState.toLowerCase().trim())) ||
        (d.location && d.location.toLowerCase().includes(searchState.toLowerCase().trim()))
      );
    }

    if (searchRadius && userLat && userLng) {
      const radiusKm = parseFloat(searchRadius);
      results = results
        .filter(d => {
          const dLat = parseFloat(d.lat || d.latitude);
          const dLng = parseFloat(d.lon || d.longitude);
          if (!dLat || !dLng || isNaN(dLat) || isNaN(dLng)) return false;
          const dist = haversine(userLat, userLng, dLat, dLng);
          d._distance = dist;
          return dist <= radiusKm;
        })
        .sort((a, b) => a._distance - b._distance);
    }

    setFilteredDonors(results);
    setSearched(true);
  }

  function clearFilters() {
    setSearchBlood("");
    setSearchCity("");
    setSearchState("");
    setSearchRadius("");
    setFilteredDonors([]);
    setSearched(false);
  }

  function viewProfile(donorId) {
    nav(`/donor/${donorId}`);
  }

  if (loading) {
    return (
      <div className="fade-in" style={{ textAlign: "center", padding: 48 }}>
        <div className="card" style={{ display: "inline-block", padding: 48 }}>
          <div className="spin" style={{ fontSize: 32, marginBottom: 16 }}>⏳</div>
          <p style={{ fontSize: 16, fontWeight: 600 }}>Loading donors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {/* ── Header ── */}
      <div className="section-header slide-up" style={{ marginBottom: 24 }}>
        <h1>🔍 Find Blood Donors</h1>
        <p style={{ color: "var(--text-muted)" }}>
          Search for donors by blood type, location, or use your current location
        </p>
      </div>

      {/* ── Filter Bar ── */}
      <div className="filter-bar slide-up">
        <div className="filter-grid">
          {/* Blood Group */}
          <div>
            <label className="form-label">Blood Group</label>
            <select
              className="select-white"
              value={searchBlood}
              onChange={(e) => setSearchBlood(e.target.value)}
            >
              <option value="">All Types</option>
              {bloodTypes.map(bt => (
                <option key={bt} value={bt}>{bt}</option>
              ))}
            </select>
          </div>

          {/* City */}
          <div>
            <label className="form-label">City</label>
            <input
              className="input-white"
              placeholder="Enter city"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
            />
          </div>

          {/* State */}
          <div>
            <label className="form-label">State</label>
            <input
              className="input-white"
              placeholder="Enter state"
              value={searchState}
              onChange={(e) => setSearchState(e.target.value)}
            />
          </div>

          {/* Radius */}
          <div>
            <label className="form-label">Radius (km)</label>
            <input
              type="number"
              className="input-white"
              placeholder="e.g. 10"
              value={searchRadius}
              onChange={(e) => setSearchRadius(e.target.value)}
            />
          </div>

          {/* Use My Location */}
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button
              className={`btn-outline ${locationLoading ? "btn-loading" : ""}`}
              onClick={handleUseLocation}
              disabled={locationLoading}
              aria-label="Use my current location"
              style={{ width: "100%", height: 46 }}
            >
              <FaMapMarkerAlt /> Use My Location
            </button>
          </div>

          {/* Search */}
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button
              className="btn-red"
              onClick={handleSearch}
              style={{ width: "100%", height: 46 }}
            >
              <FaSearch /> Search
            </button>
          </div>
        </div>

        {/* Location message toast */}
        {locationMessage && (
          <div
            className={`notice ${locationMessage.type === "success" ? "notice-success" : ""}`}
            style={{ marginTop: 16 }}
            role="alert"
          >
            {locationMessage.text}
          </div>
        )}

        {/* Results count */}
        {searched && (
          <div style={{
            marginTop: 16,
            padding: 10,
            background: "var(--bg)",
            borderRadius: "var(--radius)",
            textAlign: "center"
          }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              {filteredDonors.length} {filteredDonors.length === 1 ? "donor" : "donors"} found
            </span>
            {filteredDonors.length > 0 && (
              <button
                className="btn-sm"
                onClick={clearFilters}
                style={{
                  marginLeft: 12,
                  background: "none",
                  border: "none",
                  color: "var(--primary)",
                  cursor: "pointer",
                  fontWeight: 600,
                  textDecoration: "underline"
                }}
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Donor Cards ── */}
      {searched && (
        <div className="slide-up">
          {filteredDonors.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h2 style={{ marginBottom: 8 }}>No Donors Found</h2>
              <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>
                Try adjusting your search filters or broaden your search area.
              </p>
              <button className="btn-outline" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="donor-grid">
              {filteredDonors.map((donor) => (
                <div
                  key={donor.id}
                  className="donor-card"
                  onClick={() => viewProfile(donor.id)}
                  style={{ cursor: "pointer" }}
                >
                  {/* Avatar & Name */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <div className="avatar avatar-md">
                      {initials(donor.name)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 className="donor-name" style={{
                        margin: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}>
                        {donor.name}
                      </h3>
                      <span className="badge badge-blood" style={{ marginTop: 4 }}>
                        {donor.blood}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div style={{ marginBottom: 12, fontSize: 14, color: "var(--text-muted)" }}>
                    {(donor.city || donor.location) && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <FaMapMarkerAlt style={{ fontSize: 12 }} />
                        <span>{donor.city ? `${donor.city}${donor.state ? ", " + donor.state : ""}` : donor.location}</span>
                      </div>
                    )}
                    {donor._distance != null && (
                      <div style={{ marginBottom: 4 }}>
                        📍 {donor._distance.toFixed(1)} km away
                      </div>
                    )}
                    {donor.phone && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <FaPhone style={{ fontSize: 11 }} />
                        <span>{donor.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Availability */}
                  {donor.availableForDonation !== false && (
                    <div className="badge badge-available" style={{ marginBottom: 12, alignSelf: "flex-start" }}>
                      ✓ Available
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                    {donor.phone && (
                      <a
                        href={`tel:${donor.phone}`}
                        className="btn-outline btn-sm"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Call ${donor.name}`}
                        style={{ flex: 1, justifyContent: "center" }}
                      >
                        <FaPhone style={{ fontSize: 12 }} /> Call
                      </a>
                    )}
                    <button
                      className="btn-red btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        nav("/request");
                      }}
                      style={{ flex: 1 }}
                    >
                      Request Blood
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Initial state: show all donors ── */}
      {!searched && (
        <div className="slide-up">
          <div className="card" style={{ textAlign: "center", padding: 32 }}>
            <p style={{ color: "var(--text-muted)", fontSize: 16, margin: 0 }}>
              Use the filters above and click <strong>Search</strong> to find blood donors near you.
            </p>
          </div>
        </div>
      )}

      {/* ── Register CTA ── */}
      <div className="card slide-up" style={{
        marginTop: 32,
        padding: 32,
        textAlign: "center",
        background: "linear-gradient(135deg, #fff5f5, #ffffff)",
        borderColor: "rgba(220, 53, 69, 0.15)"
      }}>
        <h3 style={{ marginBottom: 8 }}>Want to become a donor?</h3>
        <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>
          Register today and help save lives in your community.
        </p>
        <button className="btn-red" onClick={() => nav("/register")}>
          🩸 Register as Donor
        </button>
      </div>
    </div>
  );
}