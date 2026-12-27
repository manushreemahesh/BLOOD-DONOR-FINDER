import React, { useState, useContext } from "react";
import { TranslationContext } from "../App";
import "../styles.css";

export default function AdminLogin({ onSuccess }) {
  const { t } = useContext(TranslationContext);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const ADMIN = { username: "admin", password: "admin123" };

  function submit(e) {
    e.preventDefault();
    if (username === ADMIN.username && password === ADMIN.password) {
      onSuccess();
    } else {
      alert(t("admin.invalid"));
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "20px auto" }} className="fade-in">
      <div className="card-glass slide-up" style={{ padding: 22, textAlign: "center" }}>
        <h2 style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "center", color: "#fff" }}>
          <img src={new URL("../assests/bloodlogo.png", import.meta.url)} alt="logo" style={{ width:36, height:36 }} />
          <span>{t("admin.loginTitle")}</span>
        </h2>
        <p className="small" style={{ color: "#fff" }}>{t("admin.loginSubtitle")}</p>

        <form onSubmit={submit} style={{ marginTop: 12, display: "grid", gap: 10 }}>
          <input className="input-white" placeholder={t("admin.username")} value={username} onChange={e => setUsername(e.target.value)} />
          <input className="input-white" placeholder={t("admin.password")} type="password" value={password} onChange={e => setPassword(e.target.value)} />

          <button className="btn-red" type="submit">{t("admin.signIn")}</button>
        </form>
      </div>
    </div>
  );
}
