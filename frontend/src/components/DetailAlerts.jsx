/**
 * DetailAlerts.jsx — Custom Alerts Configuration Modal
 */
import { useState, useEffect } from "react";
import { useTranslation } from "../hooks/useTranslation.js";

export default function DetailAlerts({ onClose, apiBaseUrl }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/detail/alerts`);
        if (!res.ok) throw new Error("Failed to fetch alerts data");
        const json = await res.json();
        setData(json);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [apiBaseUrl]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t("detailCards.alerts.title")}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading && <div className="modal-body"><p>{t("loading")}</p></div>}
        {error && <div className="modal-body"><p style={{color: "var(--danger)"}}>{error}</p></div>}

        {data && (
          <div className="modal-body">
            <p style={{fontSize: "12px", color: "var(--muted)", marginBottom: "20px"}}>
              {t("detailCards.alerts.subtitle")}
            </p>

            <div className="alerts-list">
              {[
                {condition: "High Churn Risk", threshold: "> 70% churn probability", count: data.high_churn_users || 0},
                {condition: "Low Health Score", threshold: "< 40 health score", count: data.low_health_users || 0},
                {condition: "Inactive Users", threshold: "> 30 days no activity", count: data.inactive_users || 0},
              ].map((alert, idx) => (
                <div key={idx} className="alert-rule" style={{
                  padding: "12px",
                  marginBottom: "12px",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  backgroundColor: "var(--surface2)"
                }}>
                  <div style={{fontWeight: 600, marginBottom: "4px"}}>{alert.condition}</div>
                  <div style={{fontSize: "12px", color: "var(--muted)", marginBottom: "8px"}}>
                    Condition: {alert.threshold}
                  </div>
                  <div style={{color: "var(--accent)", fontWeight: 600}}>
                    {alert.count} users affected
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
