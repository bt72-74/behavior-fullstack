/**
 * App.jsx — Main router, connected to FastAPI backend via usePipeline hook
 * FULLY ENGLISH VERSION
 */
import { useState, useEffect } from "react";
import { css }             from "./styles.js";
import { usePipeline }     from "./hooks/usePipeline.js";
import { useTranslation }  from "./hooks/useTranslation.js";
import Toast               from "./components/Toast.jsx";
import LoginPage           from "./components/LoginPage.jsx";
import UploadPage          from "./components/UploadPage.jsx";
import Dashboard           from "./components/Dashboard.jsx";
import ApiSettingsPage     from "./components/ApiSettingsPage.jsx";

export default function App() {
  const [page,       setPage]       = useState("login");
  const [creds,      setCreds]      = useState(null);
  const [parsedDate, setParsedDate] = useState("");
  const [toast,      setToast]      = useState(null);
  const { t, tp }                    = useTranslation();

  const { steps, result, loading, error, backendOk, runCSV, runDB, checkBackend, reset } = usePipeline();

  const showToast = (msg, type="success") => setToast({ msg, type });

  // Ping backend when leaving login
  useEffect(() => {
    if (page !== "login") checkBackend();
  }, [page]);

  const handleLogin = async (c) => {
    setCreds(c);
    if (c.mode === "api") {
      showToast(tp("notifications.connected", { platform: c.platform }), "success");
      try {
        const ok = await checkBackend();
        if (!ok) showToast(t("notifications.backendOffline"), "error");
      } catch {}
    }
    setPage("upload");
  };

  const handleManual = () => {
    setCreds({ platform: "CSV Manual", mode: "manual" });
    setPage("upload");
  };

  const handleProcess = async (usersFile, buysFile, sellsFile) => {
    try {
      await runCSV(usersFile, buysFile, sellsFile);
      setParsedDate(new Date().toLocaleString("en-US"));
      setPage("dashboard");
      showToast(t("notifications.pipelineComplete"), "success");
    } catch (e) {
      showToast(e.message || t("notifications.error"), "error");
    }
  };

  const handleSaveApi = (c) => {
    setCreds(c);
    showToast(t("notifications.settingsSaved"), "success");
  };

  const handleLogout = () => {
    setCreds(null); reset(); setPage("login");
  };

  return (
    <>
      <style>{css}</style>
      <div className="noise-bg" />
      <div className="app">

        {page !== "login" && (
          <header className="header">
            <div className="header-left">
              <div className="logo-hex" style={{width:32,height:32,fontSize:14}}>⬡</div>
              <span style={{fontWeight:800,fontSize:15}}>{t("appName")}</span>
              <nav style={{display:"flex",gap:"4px",marginLeft:"16px"}}>
                <button className={`nav-btn ${page==="upload"?"active":""}`} onClick={()=>setPage("upload")}>{t("header.uploadCSV")}</button>
                {result && <button className={`nav-btn ${page==="dashboard"?"active":""}`} onClick={()=>setPage("dashboard")}>{t("header.dashboard")}</button>}
                <button className={`nav-btn ${page==="api-settings"?"active":""}`} onClick={()=>setPage("api-settings")}>{t("header.settings")}</button>
              </nav>
            </div>
            <div className="header-right">
              {/* Backend status badge */}
              <div className={`api-badge ${backendOk===false?"badge-warn":""}`}>
                <span className="dot" style={{background:backendOk===false?"var(--danger)":backendOk===true?"var(--accent)":"var(--muted)"}}/>
                {backendOk===false?t("header.backendOffline"):backendOk===true?t("header.backendOnline"):t("header.backendUnknown")}
              </div>
              <div className="api-badge">
                <span className="dot"/>
                {creds?.platform||"CSV"} {creds?.apiKey?"· API":"· Manual"}
              </div>
              <button className="logout-btn" onClick={handleLogout}>{t("logout")}</button>
            </div>
          </header>
        )}

        <main className="main">
          {page==="login"       && <LoginPage onLogin={handleLogin} onManual={handleManual}/>}
          {page==="upload"      && <UploadPage onProcess={handleProcess} steps={steps} loading={loading}/>}
          {page==="dashboard"   && result && <Dashboard data={result} creds={creds} parsedDate={parsedDate} onReprocess={()=>setPage("upload")}/>}
          {page==="api-settings"&& <ApiSettingsPage creds={creds} onSave={handleSaveApi}/>}
        </main>

        {toast && <Toast msg={toast.msg} type={toast.type} onDone={()=>setToast(null)}/>}
      </div>
    </>
  );
}
