"""
tests/test_pipeline.py
تست کامل pipeline با داده‌های نمونه.
اجرا: python tests/test_pipeline.py
"""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..","backend"))

import pandas as pd
from core.pipeline import (
    clean_users, clean_logs, build_features,
    run_modeling, run_scoring, run_full_pipeline,
    feat_clv, feat_churn_prevention, feat_affinity,
    feat_behavioral_segmentation, feat_cart_abandonment,
    feat_seasonality, feat_price_sensitivity,
    feat_return_prediction, feat_health_score,
    feat_engagement, feat_market_manipulation,
    feat_liquidity_impact, feat_realtime_churn,
    feat_anomaly_alerts, feat_retention_cohorts,
    feat_campaign_effectiveness, feat_predictive_segmentation,
    feat_customer_journey, feat_auto_insights,
)

# ─── Load sample data ─────────────────────────────────────────────────────────
SAMPLE = os.path.join(os.path.dirname(__file__), "..", "sample-data")

def load():
    users = pd.read_csv(f"{SAMPLE}/users.csv")
    buys  = pd.read_csv(f"{SAMPLE}/buy_logs.csv")
    sells = pd.read_csv(f"{SAMPLE}/sell_logs.csv")
    return users, buys, sells

# ─── Individual feature tests ─────────────────────────────────────────────────

def test_clean():
    users, buys, sells = load()
    cu = clean_users(users)
    cb = clean_logs(buys)
    cs = clean_logs(sells)
    assert "user_id" in cu.columns
    assert "value" in cb.columns
    assert "timestamp" in cs.columns
    assert cb["value"].dtype == float
    print(f"  ✓ clean_users={len(cu)}  clean_buys={len(cb)}  clean_sells={len(cs)}")


def test_features():
    users, buys, sells = load()
    cu = clean_users(users)
    cb = clean_logs(buys)
    cs = clean_logs(sells)
    df = build_features(cu, cb, cs)
    assert "buy_frequency"   in df.columns
    assert "net_profit"      in df.columns
    assert "inactive_periods"in df.columns
    print(f"  ✓ features shape={df.shape}  cols={list(df.columns)[:6]}…")


def test_modeling():
    users, buys, sells = load()
    cu = clean_users(users); cb = clean_logs(buys); cs = clean_logs(sells)
    df = build_features(cu, cb, cs)
    result, df2 = run_modeling(df)
    assert "cluster"     in df2.columns
    assert "churn"       in df2.columns
    assert "churn_proba" in df2.columns
    print(f"  ✓ clusters={result.get('segments')}  churn_rate={result.get('churn_rate'):.2f}")


def test_scoring():
    users, buys, sells = load()
    cu = clean_users(users); cb = clean_logs(buys); cs = clean_logs(sells)
    df = build_features(cu, cb, cs)
    _, df = run_modeling(df)
    df = run_scoring(df)
    assert "behavior_score" in df.columns
    assert df["behavior_score"].between(0,100).all()
    print(f"  ✓ behavior_score  min={df['behavior_score'].min():.1f}  max={df['behavior_score'].max():.1f}  avg={df['behavior_score'].mean():.1f}")


def test_all_insights():
    users, buys, sells = load()
    cu = clean_users(users); cb = clean_logs(buys); cs = clean_logs(sells)
    df = build_features(cu, cb, cs)
    _, df = run_modeling(df)
    df  = run_scoring(df)
    hs, df = feat_health_score(df)

    results = {
        "clv":                     feat_clv(df),
        "churn_prevention":        feat_churn_prevention(df),
        "affinity":                feat_affinity(cb),
        "behavioral_segmentation": feat_behavioral_segmentation(df),
        "cart_abandonment":        feat_cart_abandonment(cb, cs),
        "seasonality":             feat_seasonality(cb),
        "price_sensitivity":       feat_price_sensitivity(cb),
        "return_prediction":       feat_return_prediction(df),
        "health_score":            hs,
        "engagement":              feat_engagement(df),
        "market_manipulation":     feat_market_manipulation(cb, cs),
        "liquidity_impact":        feat_liquidity_impact(cb),
        "realtime_churn":          feat_realtime_churn(df),
        "anomaly_alerts":          feat_anomaly_alerts(df, cb, cs),
        "retention_cohorts":       feat_retention_cohorts(cu, cb, cs),
        "campaign_effectiveness":  feat_campaign_effectiveness(cu, df),
        "predictive_segmentation": feat_predictive_segmentation(df),
        "customer_journey":        feat_customer_journey(cu, cb, cs, df),
        "auto_insights":           feat_auto_insights({
                                       "churn_rate_pct": round(df.get("churn", pd.Series(0)).mean()*100, 1),
                                       "avg_health_score": float(df["health_score"].mean())
                                     }, {}),
    }
    assert len(results) == 19
    for name, r in results.items():
        status = "✓" if isinstance(r, dict) and "error" not in r else "⚠"
        print(f"  {status} {name}: {list(r.keys())[:3]}…")


def test_full_pipeline():
    users, buys, sells = load()
    result = run_full_pipeline(users, buys, sells)

    assert "summary"     in result
    assert "modeling"    in result
    assert "insights"    in result
    assert "user_scores" in result
    assert len(result["insights"]) == 19

    s = result["summary"]
    assert "anomaly_alert_count" in s
    assert "cohort_count" in s
    print(f"\n  📊 FULL PIPELINE OUTPUT:")
    print(f"  {'─'*50}")
    print(f"  total_users          : {s['total_users']}")
    print(f"  churn_rate_pct       : {s['churn_rate_pct']}%")
    print(f"  avg_behavior_score   : {s['avg_behavior_score']}")
    print(f"  avg_health_score     : {s['avg_health_score']}")
    print(f"  total_buy_volume     : {s['total_buy_volume']:,.0f}")
    print(f"  total_sell_volume    : {s['total_sell_volume']:,.0f}")
    print(f"  avg_net_profit       : {s['avg_net_profit']}")
    print(f"  active_users         : {s['active_users']}")
    print(f"  dormant_users        : {s['dormant_users']}")
    print(f"  wash_trading_suspects: {s['wash_trading_suspects']}")
    print(f"  at_risk_realtime     : {s['at_risk_realtime']}")
    print(f"  {'─'*50}")

    m = result["modeling"]
    print(f"  segments             : {m.get('segments')}")
    if "rf_accuracy" in m:
        print(f"  rf_accuracy          : {m['rf_accuracy']*100:.1f}%")
    if "logistic_accuracy" in m:
        print(f"  logistic_accuracy    : {m['logistic_accuracy']*100:.1f}%")
    print(f"  {'─'*50}")

    ins = result["insights"]
    print(f"  CLV avg              : {ins['clv'].get('avg_clv')}")
    print(f"  Affinity top pair    : {list(ins['affinity']['top_pairs'].items())[:1]}")
    print(f"  Cart abandonment     : {ins['cart_abandonment']['abandoned_count']} ({ins['cart_abandonment']['abandonment_rate_pct']}%)")
    print(f"  Engagement active    : {ins['engagement']['active']} ({ins['engagement']['active_pct']}%)")
    print(f"  Wash trading         : {ins['market_manipulation']['wash_trading_count']}")
    print(f"  Pump & dump          : {ins['market_manipulation']['pump_count']}")
    print(f"  Health score avg     : {ins['health_score']['avg_health_score']}")
    print(f"  At-risk realtime     : {ins['realtime_churn']['at_risk_count']}")
    print(f"  {'─'*50}")
    print(f"  user_scores (sample) :")
    for u in result["user_scores"][:3]:
        print(f"    {u['user_id']}  behavior={u.get('behavior_score')}  health={u.get('health_score')}  churn%={round((u.get('churn_proba') or 0)*100,1)}")


# ─── Runner ───────────────────────────────────────────────────────────────────
TESTS = [
    ("Clean Data",       test_clean),
    ("Feature Engineering", test_features),
    ("Modeling",         test_modeling),
    ("Scoring",          test_scoring),
    ("All Insights",     test_all_insights),
    ("Full Pipeline",    test_full_pipeline),
]

if __name__ == "__main__":
    passed = 0
    failed = 0
    print("\n" + "═"*55)
    print("  BehaviorEngine — Test Suite")
    print("═"*55)
    for name, fn in TESTS:
        print(f"\n▶ {name}")
        try:
            fn()
            passed += 1
        except Exception as e:
            print(f"  ✗ FAILED: {e}")
            failed += 1
    print("\n" + "═"*55)
    print(f"  نتیجه: {passed} passed  {failed} failed")
    print("═"*55 + "\n")
    sys.exit(0 if failed == 0 else 1)
