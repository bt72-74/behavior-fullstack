/**
 * DetailForecast.jsx — 6-Month Forecast Modal
 */
import { useState, useEffect } from "react";
import { useTranslation } from "../hooks/useTranslation.js";
import BarChart from "./BarChart.jsx";

export default function DetailForecast({ onClose, apiBaseUrl }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/detail/forecast`);
        if (!res.ok) throw new Error("Failed to fetch forecast data");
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
          <h2>{t("detailCards.forecast.title")}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading && <div className="modal-body"><p>{t("loading")}</p></div>}
        {error && <div className="modal-body"><p style={{color: "var(--danger)"}}>{error}</p></div>}

        {data && (
          <div className="modal-body">
            <p style={{fontSize: "12px", color: "var(--muted)", marginBottom: "20px"}}>
              {t("detailCards.forecast.subtitle")}
            </p>

            {data.forecast && (
              <div>
                <h4>6-Month Volume Forecast</h4>
                {typeof data.forecast === 'object' && Object.keys(data.forecast).length > 0 ? (
                  <BarChart 
                    data={Object.entries(data.forecast).map(([month, value]) => ({
                      label: month,
                      value: value
                    }))}
                    color="blue"
                  />
                ) : (
                  <p>{t("detailCards.noData")}</p>
                )}
              </div>
            )}

            {data.trend && (
              <div style={{marginTop: "20px"}}>
                <h4>Trend</h4>
                <p style={{fontSize: "14px"}}>{data.trend}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
