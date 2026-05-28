/**
 * src/components/Dashboard.jsx
 * Renders full analysis from FastAPI backend response.
 * Expects: { summary, modeling, insights, user_scores }
 */
import { useState } from "react";
import { useTranslation } from "../hooks/useTranslation.js";
import Donut    from "./Donut.jsx";
import BarChart from "./BarChart.jsx";

export default function Dashboard({ data, creds, parsedDate, onReprocess }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState("overview");
  const { summary, modeling, insights, user_scores } = data;
  const eng = insights?.engagement || {};
  const mm  = insights?.market_manipulation || {};
  const clv = insights?.clv || {};
  const aff = insights?.affinity || {};
  const hs  = insights?.health_score || {};
  const rt  = insights?.realtime_churn || {};
  const ca  = insights?.cart_abandonment || {};
  const seas= insights?.seasonality || {};
  const ps  = insights?.price_sensitivity || {};
  const rp  = insights?.return_prediction || {};
  const li  = insights?.liquidity_impact || {};
  const bs  = insights?.behavioral_segmentation || {};

  const symbolData = Object.entries(seas.monthly_volume||{}).map(([k,v])=>({label:k,value:v}));
  const affinityData = Object.entries(aff.top_pairs||{}).map(([k,v])=>({label:k,value:v})).slice(0,8);
  const psData = Object.entries(ps.elasticity_by_symbol||{}).map(([k,v])=>({label:k,value:Math.abs(v)}));
  const liData = Object.entries(li.slippage_index_by_symbol||{}).map(([k,v])=>({label:k,value:parseFloat(v.toFixed(4))}));
  const segData = Object.entries(bs.segment_counts||{}).map(([k,v])=>({label:k,value:v}));
  const anomaly = insights?.anomaly_alerts || {};
  const cohorts = insights?.retention_cohorts || {};
  const campaign = insights?.campaign_effectiveness || {};
  const predictive = insights?.predictive_segmentation || {};
  const journey = insights?.customer_journey || {};
  const autoInsights = insights?.auto_insights?.narratives || [];

  const TABS = ["overview","insights","users","alerts"];
  const TAB_LABELS = {overview:t("dashboard.tabs.overview"),insights:t("dashboard.tabs.features"),users:t("dashboard.tabs.users"),alerts:t("dashboard.tabs.alerts")};

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dash-header">
        <div>
          <div className="dash-title">{t("dashboard.title")}</div>
          <div className="dash-meta">// {t("dashboard.processed")}: {parsedDate} · {creds?.platform||"CSV"} · {t("dashboard.backend")}: FastAPI</div>
        </div>
        <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
          {TABS.map(t=>(
            <button key={t} className={`nav-btn ${tab===t?"active":""}`}
              style={{border:"1px solid var(--border)"}} onClick={()=>setTab(t)}>
              {TAB_LABELS[t]}
            </button>
          ))}
          <button className="nav-btn" style={{border:"1px solid var(--border)"}} onClick={onReprocess}>↺ {t("dashboard.reprocess")}</button>
        </div>
      </div>

      {/* ── TAB: OVERVIEW ── */}
      {tab==="overview" && <>
        {/* KPI Row 1 */}
        <div className="kpi-row">
          {[
            {label:t("dashboard.kpi.totalUsers"),      value:summary.total_users,                       cls:"kpi-blue",   sub:t("dashboard.kpi.registered")},
            {label:t("dashboard.kpi.churnRate"),        value:`${summary.churn_rate_pct}%`,              cls:summary.churn_rate_pct>30?"kpi-danger":"kpi-warn", sub:`${summary.churn_count} ${t("dashboard.kpi.churnUsers")}`},
            {label:t("dashboard.kpi.totalBuyVolume"),    value:Number(summary.total_buy_volume).toLocaleString(),  cls:"kpi-accent", sub:t("dashboard.kpi.units")},
            {label:t("dashboard.kpi.avgProfit"),     value:summary.avg_net_profit,                    cls:summary.avg_net_profit>=0?"kpi-accent":"kpi-danger", sub:t("dashboard.kpi.perUser")},
          ].map((k,i)=>(
            <div key={i} className="kpi-card" style={{animationDelay:`${i*0.07}s`}}>
              <div className="kpi-label">{k.label}</div>
              <div className={`kpi-value ${k.cls}`}>{k.value}</div>
              <div className="kpi-sub">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* KPI Row 2 */}
        <div className="kpi-row">
          <div className="kpi-card" style={{animationDelay:"0.28s"}}>
            <div className="kpi-label">{t("dashboard.kpi.behaviorScore")}</div>
            <div className="score-ring-wrap">
              <div className="score-ring">
                <Donut value={summary.avg_behavior_score} color="var(--accent)" size={80} stroke={7}/>
                <div className="score-ring-text">
                  <span className="score-ring-num" style={{color:"var(--accent)"}}>{summary.avg_behavior_score}</span>
                  <span className="score-ring-lbl">avg</span>
                </div>
              </div>
              <div style={{fontSize:"12px",color:"var(--muted)",fontFamily:"var(--font-mono)"}}>{t("dashboard.kpi.behaviorScoreDesc")}<br/>from 100</div>
            </div>
          </div>
          <div className="kpi-card" style={{animationDelay:"0.35s"}}>
            <div className="kpi-label">{t("dashboard.kpi.healthScore")}</div>
            <div className="score-ring-wrap">
              <div className="score-ring">
                <Donut value={summary.avg_health_score} color="var(--accent2)" size={80} stroke={7}/>
                <div className="score-ring-text">
                  <span className="score-ring-num" style={{color:"var(--accent2)"}}>{summary.avg_health_score}</span>
                  <span className="score-ring-lbl">avg</span>
                </div>
              </div>
              <div style={{fontSize:"12px",color:"var(--muted)",fontFamily:"var(--font-mono)"}}>{t("dashboard.kpi.healthScoreDesc")}<br/>from 100</div>
            </div>
          </div>
          <div className="kpi-card" style={{animationDelay:"0.42s"}}>
            <div className="kpi-label">Wash Trading</div>
            <div className="kpi-value kpi-danger">{mm.wash_trading_count||0}</div>
            <div className="kpi-sub">{mm.pump_count||0} pump suspect</div>
          </div>
          <div className="kpi-card" style={{animationDelay:"0.49s"}}>
            <div className="kpi-label">{t("dashboard.kpi.atRisk")}</div>
            <div className="kpi-value kpi-warn">{rt.at_risk_count||0}</div>
            <div className="kpi-sub">real-time alert</div>
          </div>
        </div>

        {/* Engagement + Seasonality */}
        <div className="dash-grid">
          <div className="dash-card">
            <div className="card-title">Engagement <span className="card-tag">active/semi/dormant</span></div>
            <div className="engage-bars">
              {[
                {label:`Active (${eng.active_pct}%)`,      val:eng.active,      color:"var(--accent)",  pct:eng.active_pct},
                {label:`Semi-Active (${eng.semi_pct}%)`,   val:eng.semi_active, color:"var(--accent2)", pct:eng.semi_pct},
                {label:`Dormant (${eng.dormant_pct}%)`,    val:eng.dormant,     color:"var(--warn)",    pct:eng.dormant_pct},
              ].map((e,i)=>(
                <div key={i} className="engage-row">
                  <div className="engage-head">
                    <span className="engage-name">{e.label}</span>
                    <span className="engage-pct">{e.val} کاربر</span>
                  </div>
                  <div className="engage-track">
                    <div className="engage-fill" style={{width:`${e.pct}%`,background:e.color}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-card">
            <div className="card-title">{t("dashboard.features.monthlyTrend")} <span className="card-tag">seasonality</span></div>
            {symbolData.length>0 ? <BarChart data={symbolData} color="green"/> : <EmptyState/>}
          </div>

          <div className="dash-card">
            <div className="card-title">Segmentation <span className="card-tag">KMeans · {modeling?.segments ? Object.keys(modeling.segments).length : 0} clusters</span></div>
            {segData.length>0 ? <BarChart data={segData} color="blue"/> : <EmptyState/>}
          </div>

          <div className="dash-card">
            <div className="card-title">Product Affinity <span className="card-tag">co-occurrence</span></div>
            {affinityData.length>0 ? <BarChart data={affinityData} color="warn"/> : <EmptyState/>}
          </div>
        </div>

        {/* Modeling accuracy */}
        {(modeling?.rf_accuracy || modeling?.logistic_accuracy) && (
          <div className="dash-card" style={{marginBottom:"20px"}}>
            <div className="card-title">{t("dashboard.features.mlAccuracy")} <span className="card-tag">modeling</span></div>
            <div style={{display:"flex",gap:"32px",padding:"8px 0"}}>
              {modeling.rf_accuracy && (
                <div>
                  <div className="kpi-label">Random Forest</div>
                  <div className="kpi-value kpi-accent" style={{fontSize:"28px"}}>{(modeling.rf_accuracy*100).toFixed(1)}%</div>
                </div>
              )}
              {modeling.logistic_accuracy && (
                <div>
                  <div className="kpi-label">Logistic Regression</div>
                  <div className="kpi-value kpi-blue" style={{fontSize:"28px"}}>{(modeling.logistic_accuracy*100).toFixed(1)}%</div>
                </div>
              )}
            </div>
          </div>
        )}
      </>}

      {/* ── TAB: 13 FEATURES ── */}
      {tab==="insights" && (
        <div className="dash-grid">
          <InsightCard title="CLV" tag="customer lifetime value">
            <div className="kpi-label">میانگین CLV</div>
            <div className="kpi-value kpi-accent" style={{fontSize:"24px"}}>{clv.avg_clv}</div>
            <div className="kpi-sub">total: {clv.total_clv}</div>
            <div style={{marginTop:"16px"}}><BarChart data={Object.entries(clv.top_users||{}).map(([k,v])=>({label:k,value:v})).slice(0,6)} color="green"/></div>
          </InsightCard>

          <InsightCard title="Price Sensitivity" tag="elasticity">
            <BarChart data={psData} color="blue"/>
            <div style={{fontSize:"11px",color:"var(--muted)",marginTop:"12px",fontFamily:"var(--font-mono)"}}>{ps.interpretation}</div>
          </InsightCard>

          <InsightCard title="Anomaly Alerts" tag="outliers">
            <div className="kpi-value kpi-danger" style={{fontSize:"28px"}}>{anomaly.anomaly_user_count||0}</div>
            <div className="kpi-sub">شناسایی کاربران رفتار غیرطبیعی</div>
            <div style={{marginTop:"12px",fontSize:"12px",color:"var(--muted)",fontFamily:"var(--font-mono)"}}>
              نمونه: {(anomaly.sample_ids||[]).slice(0,5).join(", ") || "—"}
            </div>
          </InsightCard>

          <InsightCard title="Retention Cohorts" tag="cohorts">
            <div className="kpi-label">کوهورت‌ها</div>
            <div className="kpi-value kpi-accent" style={{fontSize:"28px"}}>{Object.keys(cohorts.cohort_sizes||{}).length}</div>
            <div className="kpi-sub">برای {cohorts.cohort_source||"cohort source"}</div>
            {cohorts.cohort_sizes && Object.entries(cohorts.cohort_sizes).slice(0,3).map(([name,val])=> (
              <div key={name} style={{fontSize:"12px",color:"var(--muted)",marginTop:"6px"}}>{name}: {val} کاربر</div>
            ))}
          </InsightCard>

          <InsightCard title="Liquidity Impact" tag="slippage">
            <BarChart data={liData.map(d=>({...d,value:Math.abs(d.value)}))} color="warn"/>
            <div style={{fontSize:"11px",color:"var(--muted)",marginTop:"12px",fontFamily:"var(--font-mono)"}}>{li.interpretation}</div>
          </InsightCard>

          <InsightCard title="Cart Abandonment" tag="buy without sell">
            <div className="kpi-value kpi-warn" style={{fontSize:"36px"}}>{ca.abandoned_count}</div>
            <div className="kpi-sub">نرخ ترک: {ca.abandonment_rate_pct}%</div>
            <div style={{marginTop:"12px",fontSize:"12px",color:"var(--muted)",fontFamily:"var(--font-mono)"}}>
              نمونه: {(ca.sample_ids||[]).slice(0,5).join(", ")}
            </div>
          </InsightCard>

          <InsightCard title="Health Score Distribution" tag="health">
            {BarChart({data:[
              {label:"Excellent (≥80)", value:hs.distribution?.excellent_80plus||0},
              {label:"Good (50-80)",    value:hs.distribution?.good_50_80||0},
              {label:"Poor (<50)",      value:hs.distribution?.poor_below_50||0},
            ], color:"green"})}
          </InsightCard>

          <InsightCard title="Return Prediction" tag="risk">
            <div style={{display:"flex",gap:"24px"}}>
              <div><div className="kpi-label">High Risk</div><div className="kpi-value kpi-danger" style={{fontSize:"28px"}}>{rp.high_risk_count}</div></div>
              <div><div className="kpi-label">Medium Risk</div><div className="kpi-value kpi-warn" style={{fontSize:"28px"}}>{rp.medium_risk_count}</div></div>
              <div><div className="kpi-label">Avg Score</div><div className="kpi-value kpi-blue" style={{fontSize:"28px"}}>{rp.avg_risk_score}</div></div>
            </div>
          </InsightCard>

          <InsightCard title="Predictive Segmentation" tag="dynamic">
            <div style={{fontSize:"12px",color:"var(--muted)",marginBottom:"8px"}}>
              {Object.entries(predictive.segment_counts||{}).map(([k,v])=>`${k}: ${v}`).join(" · ") || "داده‌ای موجود نیست"}
            </div>
            <div className="kpi-value kpi-accent" style={{fontSize:"28px"}}>{Object.values(predictive.segment_counts||{}).reduce((sum,v)=>sum+v,0)}</div>
            <div className="kpi-sub">بخش‌بندی پیش‌بینی‌شده</div>
          </InsightCard>

          <InsightCard title="Customer Journey" tag="funnel">
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:"10px"}}>
              {[
                {label:"Registered", value: journey.registered},
                {label:"First Purchase", value: journey.first_purchase},
                {label:"Repeat Purchase", value: journey.repeat_purchase},
                {label:"Stalled", value: journey.stalled},
                {label:"Churned", value: journey.churned},
              ].map((item,i)=>(
                <div key={i} style={{fontSize:"12px",color:"var(--muted)"}}><strong>{item.value||0}</strong> {item.label}</div>
              ))}
            </div>
          </InsightCard>

          <InsightCard title="Campaign Effectiveness" tag="A/B" full>
            {campaign.groups?.length ? (
              <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
                {campaign.groups.slice(0,3).map((group,i)=>(
                  <div key={i} style={{fontSize:"12px",color:"var(--muted)",background:"rgba(255,255,255,0.04)",padding:"8px",borderRadius:"10px"}}>
                    <strong>{group[campaign.campaign_column]}</strong> · {group.user_count} کاربر · CLV {group.avg_clv} · churn {group.churn_rate_pct}%
                  </div>
                ))}
              </div>
            ) : (
              <div style={{fontSize:"12px",color:"var(--muted)"}}>ستون کمپین در داده‌ها وجود ندارد.</div>
            )}
          </InsightCard>

          <InsightCard title="Auto Insights" tag="narratives" full>
            <div style={{display:"grid",gap:"10px"}}>
              {autoInsights.length ? autoInsights.map((line,i)=>(
                <div key={i} style={{fontSize:"12px",color:"var(--muted)",background:"rgba(255,255,255,0.04)",padding:"10px",borderRadius:"10px"}}>{line}</div>
              )) : <div style={{fontSize:"12px",color:"var(--muted)"}}>هیچ بینش خودکاری تولید نشده است.</div>}
            </div>
          </InsightCard>

          <InsightCard title="Market Manipulation" tag="pump & dump · wash trading" full>
            <div style={{display:"flex",gap:"40px",flexWrap:"wrap"}}>
              <div>
                <div className="kpi-label">Wash Trading Suspects</div>
                <div className="kpi-value kpi-danger" style={{fontSize:"28px"}}>{mm.wash_trading_count}</div>
                <div style={{marginTop:"12px",display:"flex",flexWrap:"wrap",gap:"6px"}}>
                  {Object.entries(mm.wash_trading_suspects||{}).slice(0,10).map(([uid,ov])=>(
                    <span key={uid} className="badge badge-red">{uid}: {ov}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="kpi-label">Pump & Dump Suspects</div>
                <div className="kpi-value kpi-warn" style={{fontSize:"28px"}}>{mm.pump_count||0}</div>
                {Object.keys(mm.pump_and_dump_suspects||{}).length===0
                  ? <div style={{color:"var(--accent)",fontSize:"12px",marginTop:"8px"}}>✓ موردی یافت نشد</div>
                  : <div style={{marginTop:"8px"}}>{Object.keys(mm.pump_and_dump_suspects).join(", ")}</div>}
              </div>
            </div>
          </InsightCard>

          <InsightCard title="Real-time Churn Actions" tag="prevention">
            <div className="kpi-value kpi-warn" style={{fontSize:"32px",marginBottom:"16px"}}>{rt.at_risk_count} کاربر</div>
            {Object.entries(rt.actions||{}).map(([k,v])=>(
              <div key={k} style={{display:"flex",gap:"8px",marginBottom:"8px",fontSize:"12px"}}>
                <span className="badge badge-blue">{k}</span>
                <span style={{color:"var(--muted)",fontFamily:"var(--font-mono)"}}>{v}</span>
              </div>
            ))}
          </InsightCard>
        </div>
      )}

      {/* ── TAB: USERS ── */}
      {tab==="users" && (
        <div className="dash-card full" style={{overflowX:"auto"}}>
          <div className="card-title">جدول امتیاز کاربران <span className="card-tag">{user_scores?.length} کاربر</span></div>
          <table className="data-table">
            <thead>
              <tr>
                <th>User ID</th><th>Behavior</th><th>Health</th><th>Churn%</th>
                <th>Cluster</th><th>Active Days</th><th>Net Profit</th>
                <th>Buy Freq</th><th>Risk</th><th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {(user_scores||[]).map((u,i)=>(
                <tr key={i}>
                  <td style={{fontFamily:"var(--font-mono)"}}>{u.user_id}</td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
                      <Donut value={u.behavior_score||0} color="var(--accent)" size={24} stroke={3}/>
                      <span style={{fontFamily:"var(--font-mono)",fontSize:"11px"}}>{u.behavior_score}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
                      <Donut value={u.health_score||0} color="var(--accent2)" size={24} stroke={3}/>
                      <span style={{fontFamily:"var(--font-mono)",fontSize:"11px"}}>{u.health_score}</span>
                    </div>
                  </td>
                  <td><span style={{fontFamily:"var(--font-mono)",fontSize:"11px"}}>{u.churn_proba!=null?(u.churn_proba*100).toFixed(0)+"%":"—"}</span></td>
                  <td><span className="badge badge-blue">C{u.cluster??"-"}</span></td>
                  <td style={{fontFamily:"var(--font-mono)"}}>{u.active_days??u.inactive_periods??"-"}</td>
                  <td style={{fontFamily:"var(--font-mono)",color:u.net_profit>=0?"var(--accent)":"var(--danger)"}}>{u.net_profit?.toFixed(1)}</td>
                  <td style={{fontFamily:"var(--font-mono)"}}>{u.buy_frequency}</td>
                  <td><span className={`badge ${(u.risk_score||0)>0.5?"badge-red":(u.risk_score||0)>0.25?"badge-warn":"badge-green"}`}>{(u.risk_score||0).toFixed(2)}</span></td>
                  <td>
                    {u.churn===1
                      ? <span className="badge badge-red">ریزش</span>
                      : (u.inactive_periods||0)>14
                        ? <span className="badge badge-warn">غیرفعال</span>
                        : <span className="badge badge-green">فعال</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── TAB: ALERTS ── */}
      {tab==="alerts" && (
        <div>
          {summary.churn_rate_pct>30 && (
            <div className="alert-box alert-warn">
              <span style={{fontSize:"20px"}}>⚠️</span>
              <div><strong>نرخ ریزش بالا:</strong> {summary.churn_rate_pct}% — پیشنهاد: کمپین reengagement + تخفیف کارمزد</div>
            </div>
          )}
          {mm.wash_trading_count>0 && (
            <div className="alert-box alert-warn">
              <span style={{fontSize:"20px"}}>🔍</span>
              <div><strong>Wash Trading:</strong> {mm.wash_trading_count} کاربر مشکوک — {Object.keys(mm.wash_trading_suspects||{}).slice(0,5).join(", ")} و…</div>
            </div>
          )}
          {rt.at_risk_count>0 && (
            <div className="alert-box alert-info">
              <span style={{fontSize:"20px"}}>📡</span>
              <div><strong>Real-time Churn:</strong> {rt.at_risk_count} کاربر ≥۱۵ روز غیرفعال — اقدام فوری توصیه می‌شود</div>
            </div>
          )}
          {ca.abandoned_count>0 && (
            <div className="alert-box alert-info">
              <span style={{fontSize:"20px"}}>🛒</span>
              <div><strong>Cart Abandonment:</strong> {ca.abandoned_count} کاربر ({ca.abandonment_rate_pct}%) خریده ولی هرگز نفروختند</div>
            </div>
          )}
          {anomaly.anomaly_user_count>0 && (
            <div className="alert-box alert-warn">
              <span style={{fontSize:"20px"}}>⚠️</span>
              <div><strong>Anomaly Alerts:</strong> {anomaly.anomaly_user_count} کاربر رفتار غیرطبیعی دارند.</div>
            </div>
          )}
          {campaign.groups?.length > 0 && (
            <div className="alert-box alert-info">
              <span style={{fontSize:"20px"}}>📈</span>
              <div><strong>Campaign groups:</strong> {campaign.groups.length} گروه تحلیل شدند.</div>
            </div>
          )}
          {rp.high_risk_count>0 && (
            <div className="alert-box alert-warn">
              <span style={{fontSize:"20px"}}>🚨</span>
              <div><strong>پرریسک:</strong> {rp.high_risk_count} کاربر با risk_score بالای ۰.۳۵ — بررسی دستی توصیه می‌شود</div>
            </div>
          )}
          {summary.churn_rate_pct<=30 && mm.wash_trading_count===0 && rt.at_risk_count===0 && anomaly.anomaly_user_count===0 && (
            <div className="alert-box alert-success">
              <span style={{fontSize:"20px"}}>✅</span>
              <div>هیچ هشدار بحرانی وجود ندارد. سیستم در وضعیت سالم است.</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function InsightCard({ title, tag, children, full }) {
  return (
    <div className={`dash-card ${full?"full":""}`}>
      <div className="card-title">{title} {tag && <span className="card-tag">{tag}</span>}</div>
      {children}
    </div>
  );
}

function EmptyState() {
  return <div style={{color:"var(--muted)",fontSize:"12px",fontFamily:"var(--font-mono)"}}>داده کافی موجود نیست</div>;
}
