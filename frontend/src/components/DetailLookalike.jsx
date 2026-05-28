/**
 * DetailLookalike.jsx — Lookalike Audience Detail Modal
 */
import { useState, useEffect } from "react";
import { useTranslation } from "../hooks/useTranslation.js";

export default function DetailLookalike({ onClose, apiBaseUrl }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/detail/lookalike`);
        if (!res.ok) throw new Error("Failed to fetch lookalike data");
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
          <h2>{t("detailCards.lookalike.title")}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading && <div className="modal-body"><p>{t("loading")}</p></div>}
        {error && <div className="modal-body"><p style={{color: "var(--danger)"}}>{error}</p></div>}

        {data && (
          <div className="modal-body">
            <p style={{fontSize: "12px", color: "var(--muted)", marginBottom: "20px"}}>
              {t("detailCards.lookalike.subtitle")}
            </p>

            {data.similar_users && Array.isArray(data.similar_users) && (
              <div>
                <h4>Top Similar Users</h4>
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Similarity Score</th>
                      <th>Behavior Score</th>
                      <th>Health Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.similar_users.slice(0, 10).map((user, idx) => (
                      <tr key={idx}>
                        <td>{user.user_id || "—"}</td>
                        <td style={{color: "var(--accent)"}}>{(user.similarity || 0).toFixed(3)}</td>
                        <td>{(user.behavior_score || 0).toFixed(1)}</td>
                        <td>{(user.health_score || 0).toFixed(1)}</td>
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
