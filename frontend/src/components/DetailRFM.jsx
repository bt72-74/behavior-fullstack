/**
 * DetailRFM.jsx — RFM Analysis Detail Modal
 * Shows RFM scores and customer segmentation
 */
import { useState, useEffect } from "react";
import { useTranslation } from "../hooks/useTranslation.js";

export default function DetailRFM({ onClose, apiBaseUrl }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/detail/rfm`);
        if (!res.ok) throw new Error("Failed to fetch RFM data");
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
          <h2>{t("detailCards.rfm.title")}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading && <div className="modal-body"><p>{t("loading")}</p></div>}
        {error && <div className="modal-body"><p style={{color: "var(--danger)"}}>{error}</p></div>}

        {data && (
          <div className="modal-body">
            <p style={{fontSize: "12px", color: "var(--muted)", marginBottom: "20px"}}>
              {t("detailCards.rfm.subtitle")}
            </p>

            <div className="detail-grid">
              <div className="detail-stat">
                <div className="stat-label">{t("detailCards.rfm.championsCount")}</div>
                <div className="stat-value" style={{color: "var(--accent)"}}>{data.champions_count || 0}</div>
              </div>
              <div className="detail-stat">
                <div className="stat-label">{t("detailCards.rfm.loyalCount")}</div>
                <div className="stat-value" style={{color: "var(--accent2)"}}>{data.loyal_count || 0}</div>
              </div>
              <div className="detail-stat">
                <div className="stat-label">{t("detailCards.rfm.atRiskCount")}</div>
                <div className="stat-value" style={{color: "var(--warn)"}}>{data.at_risk_count || 0}</div>
              </div>
              <div className="detail-stat">
                <div className="stat-label">{t("detailCards.rfm.lostCount")}</div>
                <div className="stat-value" style={{color: "var(--danger)"}}>{data.lost_count || 0}</div>
              </div>
            </div>

            {data.segments && (
              <div style={{marginTop: "20px"}}>
                <h4>{t("detailCards.rfm.viewDetails")}</h4>
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Segment</th>
                      <th>Recency</th>
                      <th>Frequency</th>
                      <th>Monetary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(data.segments).slice(0, 10).map(([userId, seg]) => (
                      <tr key={userId}>
                        <td>{userId}</td>
                        <td>{seg.segment}</td>
                        <td>{seg.recency}</td>
                        <td>{seg.frequency}</td>
                        <td>${seg.monetary?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
