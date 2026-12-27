import React, { createContext, useMemo, useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { FaHeartbeat, FaFacebookF, FaTwitter, FaInstagramSquare } from "react-icons/fa";

import Home from "./pages/Home";
import DonorRegister from "./pages/DonorRegister";
import FindDonor from "./pages/FindDonor";
import Profiles from "./pages/Profiles";
import DonorProfile from "./pages/DonorProfile";
import RequestBlood from "./pages/RequestBlood";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

import "./styles.css";

// logo
import logoImg from "./assests/bloodlogo.png";

// locales
import en from "./locales/en/translation.json";
import hi from "./locales/hi/translation.json";
import mr from "./locales/mr/translation.json";
import kn from "./locales/kn/translation.json";
import te from "./locales/te/translation.json";
import ta from "./locales/ta/translation.json";

export const TranslationContext = createContext({
  t: (k) => k,
  locale: "en",
  changeLocale: () => {}
});

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const savedLocale = localStorage.getItem("locale") || "en";
  const [locale, setLocale] = useState(savedLocale);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const LOCALES = useMemo(() => ({ en, hi, mr, kn, te, ta }), []);

  /** Translator */
  function t(key) {
    const dict = LOCALES[locale] || LOCALES.en;
    const parts = key.split(".");
    let curr = dict;
    for (let p of parts) {
      if (!curr[p]) return key;
      curr = curr[p];
    }
    return curr || key;
  }

  function changeLocale(code) {
    if (!LOCALES[code]) return;
    setLocale(code);
    localStorage.setItem("locale", code);
    setLangOpen(false);
    setMobileOpen(false);
  }

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const [isAdmin, setIsAdmin] = useState(Boolean(localStorage.getItem("isAdmin")));
  useEffect(() => {
    setIsAdmin(Boolean(localStorage.getItem("isAdmin")));
  }, [location.pathname]);

  // Active link helper
  const isActive = (path) => location.pathname === path ? "active" : "";

  return (
    <TranslationContext.Provider value={{ t, locale, changeLocale }}>
  {/* ── NAVBAR ── */}
  <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm mb-4">
    <div className="container-fluid">
      <Link to="/" className="navbar-brand d-flex align-items-center">
        <FaHeartbeat style={{ color: "var(--primary)", fontSize: 28 }} />
        <span className="ms-2" style={{ fontWeight: 700, color: "var(--primary)" }}>{t("brand.title")}</span>
      </Link>
      <button className="navbar-toggler" type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">
        <span className="navbar-toggler-icon"></span>
      </button>
      <div className={`collapse navbar-collapse ${mobileOpen ? "show" : ""}`}>
        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
          <li className="nav-item"><Link to="/" className={`nav-link ${isActive("/")}`} onClick={() => setMobileOpen(false)}>{t("nav.home")}</Link></li>
          <li className="nav-item"><Link to="/register" className={`nav-link ${isActive("/register")}`} onClick={() => setMobileOpen(false)}>{t("nav.register")}</Link></li>
          <li className="nav-item"><Link to="/find" className={`nav-link ${isActive("/find")}`} onClick={() => setMobileOpen(false)}>{t("nav.find")}</Link></li>
          <li className="nav-item"><Link to="/profiles" className={`nav-link ${isActive("/profiles")}`} onClick={() => setMobileOpen(false)}>{t("nav.profiles")}</Link></li>
          <li className="nav-item"><Link to="/request" className={`nav-link ${isActive("/request")}`} onClick={() => setMobileOpen(false)}>{t("nav.request")}</Link></li>
          <li className="nav-item"><Link to="/admin" className={`nav-link ${isActive("/admin")}`} onClick={() => setMobileOpen(false)}>{isAdmin ? t("nav.dashboard") : t("nav.admin")}</Link></li>
        </ul>
        <div className="d-flex align-items-center">
          <div className="lang-box me-2">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setLangOpen(!langOpen)}>{locale.toUpperCase()}</button>
            {langOpen && (
              <div className="dropdown-menu show" style={{ position: "absolute" }}>
                {[{ code: "en", label: "English" },{ code: "hi", label: "हिंदी" },{ code: "mr", label: "मराठी" },{ code: "kn", label: "ಕನ್ನಡ" },{ code: "te", label: "తెలుగు" },{ code: "ta", label: "தமிழ்" }].map(l => (
                  <button key={l.code} className="dropdown-item" onClick={() => changeLocale(l.code)}>{l.label}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </nav>

      {/* ── MAIN CONTENT ── */}
      <main className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 1200, margin: "0 auto" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<DonorRegister />} />
          <Route path="/find" element={<FindDonor />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/profile/:id" element={<DonorProfile />} />
          <Route path="/donor/:id" element={<DonorProfile />} />
          <Route path="/request" element={<RequestBlood />} />

          <Route
            path="/admin"
            element={
              isAdmin ? (
                <AdminDashboard
                  onLogout={() => {
                    localStorage.removeItem("isAdmin");
                    setIsAdmin(false);
                    navigate("/");
                  }}
                />
              ) : (
                <AdminLogin
                  onSuccess={() => {
                    localStorage.setItem("isAdmin", "1");
                    setIsAdmin(true);
                    navigate("/admin");
                  }}
                />
              )
            }
          />
        </Routes>
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <h4 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FaHeartbeat style={{ color: "var(--primary)" }} />
              Blood Donor Finder
            </h4>
            <p>
              Connecting blood donors with those in need. Every drop counts — 
              help save lives in your community.
            </p>
            <div className="social-icons">
              <a href="#" aria-label="Facebook"><FaFacebookF /></a>
              <a href="#" aria-label="Twitter"><FaTwitter /></a>
              <a href="#" aria-label="Instagram"><FaInstagramSquare /></a>
            </div>
          </div>

          <div>
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/find">Find Donor</Link></li>
              <li><Link to="/register">Register as Donor</Link></li>
              <li><Link to="/request">Request Blood</Link></li>
              <li><Link to="/profiles">Donor Profiles</Link></li>
            </ul>
          </div>

          <div>
            <h4>Contact</h4>
            <p>📧 support@blooddonor.com</p>
            <p>📞 +91 98765 43210</p>
            <p style={{ marginTop: 12 }}>
              Available 24/7 for emergency blood requests.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Blood Donor Finder. All rights reserved.
        </div>
      </footer>
    </TranslationContext.Provider>
  );
}
