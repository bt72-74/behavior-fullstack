/**
 * src/components/UploadPage.jsx — connected to FastAPI backend
 * ENGLISH VERSION
 */
import { useState, useRef } from "react";
import { useTranslation } from "../hooks/useTranslation.js";

const SLOTS = [
  { key: "users",  label: "users.csv",     icon: "👤", desc: "user_id, country, age, login_count, risk_score, inactive_days, churn_flag …" },
  { key: "buys",   label: "buy_logs.csv",  icon: "📈", desc: "user_id, amount, price, timestamp, symbol" },
  { key: "sells",  label: "sell_logs.csv", icon: "📉", desc: "user_id, amount, price, timestamp, symbol" },
];

export default function UploadPage({ onProcess, steps, loading }) {
  const [files, setFiles] = useState({ users: null, buys: null, sells: null });
  const [drag,  setDrag]  = useState(null);
  const [error, setError] = useState("");
  const { t } = useTranslation();

  const setFile = (key, file) => {
    if (!file?.name.endsWith(".csv")) { setError(t("upload.csvOnly")); return; }
    setError(""); setFiles((f) => ({ ...f, [key]: file }));
  };

  const allLoaded = files.users && files.buys && files.sells;

  const handleRun = async () => {
    if (!allLoaded || loading) return;
    setError("");
    try { await onProcess(files.users, files.buys, files.sells); }
    catch (e) { setError(e.message || t("upload.errorBackend")); }
  };

  return (
    <div className="upload-page">
      <div className="page-heading">{t("upload.title")}</div>
      <div className="page-sub">// {t("upload.subtitle")}</div>

      <div className="upload-grid">
        {SLOTS.map((slot) => (
          <label key={slot.key}
            className={["upload-slot", files[slot.key]?"filled":"", drag===slot.key?"drag-over":""].join(" ")}
            onDragOver={(e)=>{e.preventDefault();setDrag(slot.key);}}
            onDragLeave={()=>setDrag(null)}
            onDrop={(e)=>{e.preventDefault();setDrag(null);setFile(slot.key,e.dataTransfer.files[0]);}}>
            <input type="file" accept=".csv" onChange={(e)=>setFile(slot.key,e.target.files[0])} />
            <div className="slot-icon">{slot.icon}</div>
            <div className="slot-name">{slot.label}</div>
            <div className="slot-desc">{slot.desc}</div>
            {files[slot.key] && <div className="slot-file">✓ {files[slot.key].name}<span className="slot-count"> ({(files[slot.key].size/1024).toFixed(1)} KB)</span></div>}
          </label>
        ))}
      </div>

      {steps.length > 0 && (
        <div className="dash-card" style={{marginBottom:"20px"}}>
          <div className="card-title">⚙ {t("upload.pipelineTitle")}</div>
          <div className="progress-wrap">
            {steps.map((s,i)=>(
              <div key={i} className="progress-step">
                <span className="step-icon">
                  {s.status==="done" ? <span className="step-done">✓</span>
                   : s.status==="running" ? <span className="step-running">◎</span>
                   : <span className="step-pending">○</span>}
                </span>
                <span style={{color:s.status==="done"?"var(--text)":s.status==="running"?"var(--accent2)":"var(--muted)"}}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <div className="alert-box alert-warn" style={{marginBottom:"16px"}}><span>⚠️</span> {error}</div>}

      <div className="upload-actions">
        <button className="process-btn" disabled={!allLoaded||loading} onClick={handleRun}>
          {loading ? <><span className="spinner"/> &nbsp;{t("upload.processing")}</> : t("upload.sendButton")}
        </button>
      </div>
      {!allLoaded && !loading && (
        <div style={{marginTop:"14px",fontSize:"12px",color:"var(--muted)",fontFamily:"var(--font-mono)"}}>
          {Object.entries(files).filter(([,v])=>!v).map(([k])=>SLOTS.find(s=>s.key===k)?.label).join(" and ")} {t("upload.notLoaded")}
        </div>
      )}
    </div>
  );
}
