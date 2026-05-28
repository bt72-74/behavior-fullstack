"""
core/pipeline.py
Full pipeline: clean → merge → feature_engineering → modeling → scoring → 13 insight modules
Mirrors the original customer_behavior_machine Python project.
"""
from __future__ import annotations
import warnings
warnings.filterwarnings("ignore")

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from itertools import combinations
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split


# ══════════════════════════════════════════════════════════════════════════════
# STEP 1 — CLEAN
# ══════════════════════════════════════════════════════════════════════════════

def clean_users(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [c.strip().lower() for c in df.columns]
    for alias in ["userid", "id"]:
        if "user_id" not in df.columns and alias in df.columns:
            df.rename(columns={alias: "user_id"}, inplace=True)
    df["user_id"] = df["user_id"].astype(str).str.strip()
    num_cols = ["login_count","buy_count","sell_count","total_profit",
                "avg_profit","risk_score","inactive_days","churn_flag","age"]
    for col in num_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)
    return df.drop_duplicates("user_id")


def clean_logs(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df.columns = [c.strip().lower() for c in df.columns]
    if "user_id" not in df.columns:
        for alias in ["userid", "id"]:
            if alias in df.columns:
                df.rename(columns={alias: "user_id"}, inplace=True)
                break
    df["user_id"]  = df["user_id"].astype(str).str.strip()
    df["amount"]   = pd.to_numeric(df.get("amount", 0), errors="coerce").fillna(0)
    df["price"]    = pd.to_numeric(df.get("price",  0), errors="coerce").fillna(0)
    df["symbol"]   = df.get("symbol", pd.Series("UNKNOWN", index=df.index)).astype(str).str.upper().str.strip()
    df["timestamp"]= pd.to_datetime(df.get("timestamp", pd.Timestamp.now()), errors="coerce")
    df["value"]    = df["amount"] * df["price"]
    return df.dropna(subset=["user_id"])


# ══════════════════════════════════════════════════════════════════════════════
# STEP 2 — FEATURE ENGINEERING  (mirrors src/feature_engineering.py)
# ══════════════════════════════════════════════════════════════════════════════

def build_features(users: pd.DataFrame,
                   buys:  pd.DataFrame,
                   sells: pd.DataFrame) -> pd.DataFrame:

    # — Buy features —
    buy_feat = buys.groupby("user_id").agg(
        buy_frequency  =("amount","count"),
        avg_buy_amount =("amount","mean"),
        buy_diversity  =("symbol","nunique"),
        total_buy_vol  =("value","sum"),
    )

    # — Sell features —
    sell_feat = sells.groupby("user_id").agg(
        sell_frequency  =("amount","count"),
        avg_sell_amount =("amount","mean"),
        total_sell_vol  =("value","sum"),
    )

    # — Sell timing (avg seconds between consecutive sells per user) —
    if not sells.empty:
        ss = sells.sort_values(["user_id","timestamp"])
        sell_timing = (
            ss.groupby("user_id")["timestamp"]
            .diff().dt.total_seconds()
            .groupby(ss["user_id"]).mean()
            .rename("sell_timing")
        )
    else:
        sell_timing = pd.Series(name="sell_timing", dtype=float)

    # — Activity —
    all_act = pd.concat([buys[["user_id","timestamp"]], sells[["user_id","timestamp"]]])
    active_days      = all_act.groupby("user_id")["timestamp"].nunique().rename("active_days")
    last_action      = all_act.groupby("user_id")["timestamp"].max().rename("last_action")
    now              = all_act["timestamp"].max()
    inactive_periods = ((now - last_action).dt.days).rename("inactive_periods")

    # — Profit —
    total_buy_p  = buys.groupby("user_id")["price"].sum()
    total_sell_p = sells.groupby("user_id")["price"].sum()
    net_profit   = (total_sell_p - total_buy_p).rename("net_profit")
    profit_ratio = ((total_sell_p - total_buy_p) / total_buy_p.replace(0, 1)).rename("profit_ratio")

    df = pd.concat([buy_feat, sell_feat, sell_timing,
                    active_days, inactive_periods, net_profit, profit_ratio], axis=1)

    # Merge user metadata
    users_idx = users.set_index("user_id")
    for col in ["login_count","buy_count","sell_count","total_profit","avg_profit",
                "risk_score","inactive_days","churn_flag","age","country","gender"]:
        if col in users_idx.columns:
            df[col] = df.index.map(users_idx[col])

    df = df.fillna(0)
    return df


# ══════════════════════════════════════════════════════════════════════════════
# STEP 3 — MODELING  (mirrors src/modeling.py)
# ══════════════════════════════════════════════════════════════════════════════

def run_modeling(df: pd.DataFrame):
    result = {}
    numeric = df.select_dtypes(include=[np.number]).fillna(0)

    if len(numeric) < 3:
        df["cluster"]    = 0
        df["churn"]      = 0
        df["churn_proba"]= 0.0
        return result, df

    # KMeans segmentation
    n_clusters = min(5, len(numeric))
    scaler  = StandardScaler()
    X_sc    = scaler.fit_transform(numeric)
    km      = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels  = km.fit_predict(X_sc)
    df["cluster"] = labels
    result["segments"] = {f"Cluster_{k}": int(v)
                          for k, v in pd.Series(labels).value_counts().items()}

    # Churn label
    if "inactive_periods" in df.columns:
        df["churn"] = (df["inactive_periods"] > 14).astype(int)
    elif "churn_flag" in df.columns:
        df["churn"] = df["churn_flag"].astype(int)
    else:
        df["churn"] = 0

    result["churn_rate"] = float(df["churn"].mean())

    X = numeric.copy()
    y = df["churn"]

    if len(X) >= 10 and y.nunique() > 1:
        X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

        lr = LogisticRegression(max_iter=500)
        lr.fit(X_tr, y_tr)
        result["logistic_accuracy"] = round(lr.score(X_te, y_te), 3)

        rf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
        rf.fit(X_tr, y_tr)
        result["rf_accuracy"]       = round(rf.score(X_te, y_te), 3)
        df["churn_proba"]           = rf.predict_proba(X)[:, 1].round(3)
    else:
        df["churn_proba"] = df["churn"].astype(float)

    return result, df


# ══════════════════════════════════════════════════════════════════════════════
# STEP 4 — SCORING  (mirrors src/scoring.py)
# ══════════════════════════════════════════════════════════════════════════════

def run_scoring(df: pd.DataFrame) -> pd.DataFrame:
    mm = MinMaxScaler()

    def norm_col(col):
        if col not in df.columns:
            return np.zeros(len(df))
        v = df[[col]].fillna(0).values
        lo, hi = v.min(), v.max()
        if hi == lo:
            return np.zeros(len(df))
        return mm.fit_transform(v).flatten()

    df["activity_score"]  = norm_col("active_days")
    df["profit_score"]    = norm_col("net_profit")
    df["risk_score_norm"] = norm_col("risk_score")

    trade_raw = df.get("buy_frequency", 0) + df.get("sell_frequency", 0)
    if isinstance(trade_raw, pd.Series) and trade_raw.max() > trade_raw.min():
        df["trade_score"] = mm.fit_transform(trade_raw.values.reshape(-1,1)).flatten()
    else:
        df["trade_score"] = 0.0

    df["churn_score"] = 1 - df.get("churn", pd.Series(0, index=df.index)).fillna(0)

    df["behavior_score"] = (
        df["activity_score"]  * 0.25 +
        df["profit_score"]    * 0.30 +
        df["risk_score_norm"] * 0.15 +
        df["trade_score"]     * 0.20 +
        df["churn_score"]     * 0.10
    ) * 100
    df["behavior_score"] = df["behavior_score"].clip(0, 100).round(1)
    return df


# ══════════════════════════════════════════════════════════════════════════════
# STEP 5 — 13 INSIGHT MODULES
# ══════════════════════════════════════════════════════════════════════════════

def feat_clv(df: pd.DataFrame) -> dict:
    """1. Customer Lifetime Value"""
    if "avg_buy_amount" in df.columns:
        df = df.copy()
        df["clv"] = (df["avg_buy_amount"] * df.get("buy_frequency", 1) * 1.2).round(2)
        return {
            "top_users": df["clv"].nlargest(10).to_dict(),
            "avg_clv":   round(df["clv"].mean(), 2),
            "total_clv": round(df["clv"].sum(), 2),
        }
    return {"error": "avg_buy_amount not available"}


def feat_churn_prevention(df: pd.DataFrame) -> dict:
    """2. Churn Prevention"""
    col = "inactive_periods" if "inactive_periods" in df.columns else "inactive_days"
    at_risk = df[df[col] > 14]
    return {
        "at_risk_count":  int(len(at_risk)),
        "sample_ids":     at_risk.index[:10].tolist(),
        "churn_rate_pct": round(df.get("churn", 0).mean() * 100, 1),
        "avg_inactive_days": round(df[col].mean(), 1),
    }


def feat_affinity(buys: pd.DataFrame) -> dict:
    """3. Product Affinity (co-occurrence)"""
    pairs: dict = {}
    for uid, g in buys.groupby("user_id"):
        syms = g["symbol"].dropna().unique().tolist()
        for a, b in combinations(syms, 2):
            key = "-".join(sorted([a, b]))
            pairs[key] = pairs.get(key, 0) + 1
    top = dict(sorted(pairs.items(), key=lambda x: x[1], reverse=True)[:10])
    return {"top_pairs": top, "total_unique_pairs": len(pairs)}


def feat_behavioral_segmentation(df: pd.DataFrame) -> dict:
    """4. Behavioral Segmentation"""
    if "cluster" not in df.columns:
        return {"error": "run modeling first"}
    counts = df["cluster"].value_counts().to_dict()
    avg_scores = df.groupby("cluster")["behavior_score"].mean().round(1).to_dict()
    return {
        "segment_counts": {f"Cluster_{k}": int(v) for k, v in counts.items()},
        "avg_behavior_score_per_segment": {f"Cluster_{k}": v for k, v in avg_scores.items()},
    }


def feat_cart_abandonment(buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """5. Cart Abandonment (users who buy but never sell)"""
    buy_users  = set(buys["user_id"].unique())
    sell_users = set(sells["user_id"].unique())
    abandoned  = buy_users - sell_users
    return {
        "abandoned_count":       len(abandoned),
        "abandonment_rate_pct":  round(len(abandoned) / max(len(buy_users), 1) * 100, 1),
        "sample_ids":            list(abandoned)[:10],
    }


def feat_seasonality(buys: pd.DataFrame) -> dict:
    """6. Seasonality"""
    if buys.empty or "timestamp" not in buys.columns:
        return {"monthly_volume": {}}
    b = buys.copy()
    b["month"] = b["timestamp"].dt.to_period("M").astype(str)
    monthly = b.groupby("month")["value"].sum().round(2).to_dict()
    weekly  = b.copy()
    weekly["week"] = b["timestamp"].dt.isocalendar().week.astype(str)
    weekly_vol = weekly.groupby("week")["value"].sum().round(2).to_dict()
    return {"monthly_volume": monthly, "weekly_volume": weekly_vol}


def feat_price_sensitivity(buys: pd.DataFrame) -> dict:
    """7. Price Sensitivity"""
    if buys.empty:
        return {"error": "no buys"}
    result = {}
    for sym, g in buys.groupby("symbol"):
        if len(g) < 3:
            continue
        corr = g["price"].corr(g["amount"])
        result[sym] = round(float(corr) if not np.isnan(corr) else 0, 3)
    return {
        "elasticity_by_symbol": result,
        "interpretation": "negative = higher price → lower volume (elastic)"
    }


def feat_return_prediction(df: pd.DataFrame) -> dict:
    """8. Return / High-risk Prediction"""
    col = "risk_score" if "risk_score" in df.columns else "risk_score_norm"
    high = df[df[col] > 0.35]
    medium = df[(df[col] > 0.15) & (df[col] <= 0.35)]
    return {
        "high_risk_count":   int(len(high)),
        "medium_risk_count": int(len(medium)),
        "high_risk_ids":     high.index[:10].tolist(),
        "avg_risk_score":    round(float(df[col].mean()), 3),
    }


def feat_health_score(df: pd.DataFrame) -> dict:
    """9. Customer Health Score"""
    mm = MinMaxScaler()
    df = df.copy()

    def norm(s):
        v = s.values.reshape(-1, 1)
        return mm.fit_transform(v).flatten() if s.max() != s.min() else np.zeros(len(s))

    ad = df.get("active_days",  pd.Series(0, index=df.index))
    np_= df.get("net_profit",   pd.Series(0, index=df.index))
    ch = 1 - df.get("churn",    pd.Series(0, index=df.index)).fillna(0)

    health = (norm(ad)*0.4 + norm(np_)*0.4 + ch.values*0.2) * 100
    df["health_score"] = health.round(1)
    return {
        "top_healthy_users": df["health_score"].nlargest(10).to_dict(),
        "avg_health_score":  round(float(df["health_score"].mean()), 1),
        "distribution": {
            "excellent_80plus": int((df["health_score"] >= 80).sum()),
            "good_50_80":       int(((df["health_score"] >= 50) & (df["health_score"] < 80)).sum()),
            "poor_below_50":    int((df["health_score"] < 50).sum()),
        }
    }, df


def feat_engagement(df: pd.DataFrame) -> dict:
    """10. Engagement"""
    col   = "inactive_periods" if "inactive_periods" in df.columns else "inactive_days"
    total = len(df)
    a = int((df[col] <= 3).sum())
    s = int(((df[col] > 3) & (df[col] <= 14)).sum())
    d = int((df[col] > 14).sum())
    return {
        "active":       a, "active_pct":  round(a/max(total,1)*100, 1),
        "semi_active":  s, "semi_pct":    round(s/max(total,1)*100, 1),
        "dormant":      d, "dormant_pct": round(d/max(total,1)*100, 1),
    }


def feat_market_manipulation(buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """11. Market Manipulation (pump-and-dump + wash trading)"""
    # Pump & dump
    pump = {}
    if not buys.empty and "timestamp" in buys.columns:
        for sym, g in buys.groupby("symbol"):
            if len(g) < 5:
                continue
            g = g.sort_values("timestamp")
            times = g["timestamp"].reset_index(drop=True)
            win   = timedelta(minutes=10)
            max_r = max(
                ((times >= times[i]) & (times <= times[i]+win)).sum() / len(g)
                for i in range(len(times))
            )
            if max_r >= 0.6:
                pump[sym] = round(float(max_r), 3)

    # Wash trading
    wash = {}
    for uid, g in buys.groupby("user_id"):
        b_syms = set(g["symbol"].unique())
        s_syms = set(sells[sells["user_id"]==uid]["symbol"].unique())
        if not b_syms:
            continue
        ov = len(b_syms & s_syms) / len(b_syms)
        if ov >= 0.5:
            wash[str(uid)] = round(ov, 2)

    return {
        "pump_and_dump_suspects": pump,
        "wash_trading_suspects":  wash,
        "wash_trading_count":     len(wash),
        "pump_count":             len(pump),
    }


def feat_liquidity_impact(buys: pd.DataFrame) -> dict:
    """12. Liquidity Impact Estimator"""
    if buys.empty:
        return {"error": "no buys"}
    result = {}
    for sym, g in buys.groupby("symbol"):
        g = g.sort_values("timestamp").copy() if "timestamp" in g.columns else g.copy()
        g["cum_vol"]     = g["amount"].cumsum()
        g["price_change"]= g["price"].pct_change().fillna(0)
        if len(g) >= 3:
            corr = g["price_change"].corr(g["cum_vol"])
            result[sym] = round(float(corr) if not np.isnan(corr) else 0, 4)
    avg = round(np.mean(list(result.values())), 4) if result else 0
    return {
        "slippage_index_by_symbol": result,
        "avg_slippage_index": avg,
        "interpretation": "positive = buying pressure increases price"
    }


def feat_realtime_churn(df: pd.DataFrame) -> dict:
    """13. Real-time Churn Prevention"""
    col = "inactive_periods" if "inactive_periods" in df.columns else "inactive_days"
    at_risk = df[(df[col] >= 15) & (df.get("churn", 0) == 0)]
    return {
        "at_risk_count": int(len(at_risk)),
        "sample_ids":    at_risk.index[:10].tolist(),
        "actions": {
            "reengage_email":  "Personalized promo or fee waiver",
            "fee_waiver":      "Lower fee for next trade",
            "liquidity_offer": "Priority liquidity access",
            "push_notification": "Re-engagement push with asset performance",
        },
    }


def feat_anomaly_alerts(df: pd.DataFrame, buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """14. Anomaly Alerts / Outlier Detection"""
    if df.empty:
        return {"error": "no user features"}
    metrics = [
        "buy_frequency","sell_frequency","total_buy_vol","total_sell_vol",
        "avg_buy_amount","avg_sell_amount","net_profit","profit_ratio",
    ]
    present = [c for c in metrics if c in df.columns]
    if not present:
        return {"error": "no anomaly metrics available"}

    data = df[present].replace([np.inf, -np.inf], np.nan).fillna(0)
    zscores = (data - data.mean()) / data.std(ddof=0).replace(0, 1)
    zscores = zscores.abs().fillna(0)
    anomaly_score = zscores.max(axis=1)
    suspects = anomaly_score[anomaly_score > 2.5].sort_values(ascending=False)
    top = suspects.head(10).to_dict()
    return {
        "anomaly_user_count": int(len(suspects)),
        "top_anomaly_users": {str(k): round(float(v), 3) for k, v in top.items()},
        "sample_ids": suspects.index[:10].tolist(),
        "description": "Users with outlier volume, price, profit, or trade frequency.",
    }


def feat_retention_cohorts(users: pd.DataFrame, buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """15. Retention Cohorts"""
    users = users.copy()
    users.index = users["user_id"].astype(str)
    if "join_date" in users.columns:
        users["join_date"] = pd.to_datetime(users["join_date"], errors="coerce")
    first_action = pd.concat([
        buys[["user_id","timestamp"]],
        sells[["user_id","timestamp"]]
    ], axis=0, ignore_index=True)
    first_action["timestamp"] = pd.to_datetime(first_action["timestamp"], errors="coerce")
    first_action = first_action.dropna(subset=["user_id","timestamp"])

    if "join_date" in users.columns and users["join_date"].notna().any():
        cohort_date = users["join_date"].fillna(pd.NaT)
    else:
        cohort_date = first_action.groupby("user_id")["timestamp"].min()

    cohort_date = cohort_date.dropna()
    if cohort_date.empty:
        return {"error": "no cohort dates available"}

    cohort_df = pd.DataFrame({"cohort_date": cohort_date})
    cohort_df["cohort_month"] = cohort_df["cohort_date"].dt.to_period("M")

    logs = first_action[first_action["user_id"].isin(cohort_df.index)].copy()
    if logs.empty:
        return {"error": "no activity for cohort users"}
    logs["activity_month"] = logs["timestamp"].dt.to_period("M")
    logs = logs.join(cohort_df["cohort_month"], on="user_id")
    logs["cohort_ord"] = logs["cohort_month"].dt.year * 12 + logs["cohort_month"].dt.month
    logs["activity_ord"] = logs["activity_month"].dt.year * 12 + logs["activity_month"].dt.month
    logs["month_offset"] = logs["activity_ord"] - logs["cohort_ord"]

    cohort_sizes = cohort_df["cohort_month"].value_counts().sort_index().astype(int).to_dict()
    cohort_sizes = {str(k): v for k, v in cohort_sizes.items()}  # Convert Period to str
    
    retention = {}
    for cohort_month, size in cohort_sizes.items():
        cohort_month_period = pd.Period(cohort_month, freq="M")
        cohort_rows = logs[logs["cohort_month"] == cohort_month_period]
        retention[cohort_month] = {
            f"month_{i}": int(
                cohort_rows[cohort_rows["month_offset"] == i]["user_id"].nunique()
            ) for i in range(3)
        }
        retention[cohort_month]["month_0_rate_pct"] = round(
            retention[cohort_month]["month_0"] / max(size, 1) * 100, 1)
        retention[cohort_month]["month_1_rate_pct"] = round(
            retention[cohort_month]["month_1"] / max(size, 1) * 100, 1)
        retention[cohort_month]["month_2_rate_pct"] = round(
            retention[cohort_month]["month_2"] / max(size, 1) * 100, 1)

    return {
        "cohort_sizes": cohort_sizes,
        "retention": retention,
        "cohort_source": "join_date" if "join_date" in users.columns and users["join_date"].notna().any() else "first_purchase",
    }


def feat_campaign_effectiveness(users: pd.DataFrame, features: pd.DataFrame) -> dict:
    """16. Campaign Effectiveness"""
    markers = [
        c for c in users.columns
        if any(k in c.lower() for k in ["campaign", "promo", "discount", "experiment", "group", "cohort", "source"])
    ]
    if not markers:
        return {"error": "no campaign or experiment marker columns found"}

    marker = markers[0]
    campaign_df = users[["user_id", marker]].copy()
    campaign_df[marker] = campaign_df[marker].fillna("unknown").astype(str)
    data = features.join(campaign_df.set_index("user_id"), how="inner")
    if data.empty:
        return {"error": "campaign marker exists but no matching user features"}

    groups = []
    for name, group in data.groupby(marker):
        groups.append({
            marker: str(name),
            "user_count": int(len(group)),
            "avg_clv": round(float(group["clv"].mean()), 2) if "clv" in group.columns else None,
            "churn_rate_pct": round(float(group["churn"].mean()) * 100, 1) if "churn" in group.columns else None,
            "avg_health_score": round(float(group["health_score"].mean()), 1) if "health_score" in group.columns else None,
        })

    return {
        "campaign_column": marker,
        "groups": sorted(groups, key=lambda x: x.get("user_count", 0), reverse=True),
    }


def feat_predictive_segmentation(df: pd.DataFrame) -> dict:
    """17. Predictive Segmentation"""
    if "churn_proba" not in df.columns or "behavior_score" not in df.columns:
        return {"error": "missing churn_proba or behavior_score"}
    df = df.copy()
    df["predictive_segment"] = "standard"
    df.loc[df["churn_proba"] >= 0.6, "predictive_segment"] = "at_risk"
    df.loc[(df["behavior_score"] >= 70) & (df["churn_proba"] < 0.3), "predictive_segment"] = "high_value"
    df.loc[(df["behavior_score"] >= 40) & (df["behavior_score"] < 70) & (df["churn_proba"] < 0.4), "predictive_segment"] = "growth_opportunity"
    inactive_col = "inactive_periods" if "inactive_periods" in df.columns else "inactive_days"
    df.loc[df.get(inactive_col, pd.Series(0, index=df.index)) > 30, "predictive_segment"] = "dormant"

    counts = df["predictive_segment"].value_counts().to_dict()
    samples = {
        seg: df[df["predictive_segment"] == seg].head(3).index.tolist()
        for seg in counts.keys()
    }
    return {
        "segment_counts": counts,
        "segment_samples": samples,
        "rules": {
            "high_value": "behavior_score>=70 and churn_proba<0.3",
            "at_risk": "churn_proba>=0.6",
            "growth_opportunity": "40<=behavior_score<70 and churn_proba<0.4",
            "dormant": "inactive_periods>30 or inactive_days>30",
        },
    }


def feat_customer_journey(users: pd.DataFrame, buys: pd.DataFrame, sells: pd.DataFrame, df: pd.DataFrame) -> dict:
    """18. Customer Journey Mapping"""
    users = users.copy()
    users["join_date"] = pd.to_datetime(users.get("join_date", pd.NaT), errors="coerce")
    buys = buys.copy(); sells = sells.copy()
    buys["timestamp"] = pd.to_datetime(buys.get("timestamp", pd.NaT), errors="coerce")
    sells["timestamp"] = pd.to_datetime(sells.get("timestamp", pd.NaT), errors="coerce")
    all_activity = pd.concat([buys[["user_id","timestamp"]], sells[["user_id","timestamp"]]], axis=0, ignore_index=True)
    all_activity = all_activity.dropna(subset=["user_id","timestamp"])

    registered = len(users)
    first_purchase_count = int(buys["user_id"].nunique())
    repeat_purchase_count = int(buys.groupby("user_id").filter(lambda g: len(g) >= 2)["user_id"].nunique())
    churned = int(df.get("churn", pd.Series(0)).astype(int).sum())
    inactive_col = "inactive_periods" if "inactive_periods" in df.columns else "inactive_days"
    stalled = int((df.get(inactive_col, pd.Series(0)) > 30).sum())

    avg_days_to_first = None
    if "join_date" in users.columns and not users["join_date"].isna().all():
        first_buy = buys.groupby("user_id")["timestamp"].min()
        merged = users.set_index("user_id")["join_date"].to_frame().join(first_buy, how="inner")
        merged = merged.dropna(subset=["join_date", "timestamp"])
        if not merged.empty:
            days = (merged["timestamp"] - merged["join_date"]).dt.days.clip(lower=0)
            avg_days_to_first = round(float(days.mean()), 1)

    return {
        "registered": registered,
        "first_purchase": first_purchase_count,
        "repeat_purchase": repeat_purchase_count,
        "stalled": stalled,
        "churned": churned,
        "avg_days_to_first_purchase": avg_days_to_first,
        "funnel": {
            "registered": registered,
            "first_purchase": first_purchase_count,
            "repeat_purchase": repeat_purchase_count,
            "stalled": stalled,
            "churned": churned,
        },
    }


def feat_auto_insights(summary: dict, insights: dict) -> dict:
    """19. Auto Insights / Narratives"""
    narratives = []
    if summary.get("churn_rate_pct", 0) > 30:
        narratives.append(f"نرخ ریزش بالا است: {summary['churn_rate_pct']}% کاربران در معرض ریزش هستند.")
    else:
        narratives.append(f"نرخ ریزش مدیریت شده است: {summary['churn_rate_pct']}%.")

    if summary.get("avg_health_score", 0) < 50:
        narratives.append("سلامت مشتری متوسط پایین است؛ توجه به re-engagement ضروری است.")
    else:
        narratives.append("سلامت مشتری مناسب است اما همچنان بهینه‌سازی قابل انجام است.")

    if insights.get("anomaly_alerts", {}).get("anomaly_user_count", 0) > 0:
        narratives.append(f"{insights['anomaly_alerts']['anomaly_user_count']} کاربر دارای رفتار نامتعارف شناسایی شدند.")

    if insights.get("retention_cohorts", {}).get("cohort_sizes"):
        cohorts = insights["retention_cohorts"]["cohort_sizes"]
        top = max(cohorts.items(), key=lambda x: x[1]) if cohorts else (None, 0)
        if top[0] is not None:
            narratives.append(f"بزرگ‌ترین کوهورت ثبت‌نام مربوط به {top[0]} با {top[1]} کاربر است.")

    if insights.get("predictive_segmentation", {}).get("segment_counts"):
        segs = insights["predictive_segmentation"]["segment_counts"]
        top_seg = max(segs.items(), key=lambda x: x[1])
        narratives.append(f"بیشترین کاربران در بخش‌بندی پیش‌بینی‌شده در گروه {top_seg[0]} قرار دارند.")

    if insights.get("campaign_effectiveness", {}).get("groups"):
        groups = insights["campaign_effectiveness"]["groups"]
        best = sorted(groups, key=lambda x: x.get("avg_clv") or 0, reverse=True)[0]
        narratives.append(f"بهترین گروه کمپین {best.get(insights['campaign_effectiveness']['campaign_column'])} با Avg CLV {best.get('avg_clv')} است.")

    if insights.get("customer_journey", {}).get("funnel"):
        funnel = insights["customer_journey"]["funnel"]
        narratives.append(f"{funnel.get('first_purchase', 0)} از {funnel.get('registered', 0)} کاربران به خرید اول رسیده‌اند.")

    return {"narratives": narratives}


# ══════════════════════════════════════════════════════════════════════════════
# MASTER RUNNER
# ══════════════════════════════════════════════════════════════════════════════

def run_full_pipeline(users_df: pd.DataFrame,
                      buys_df:  pd.DataFrame,
                      sells_df: pd.DataFrame) -> dict:

    # 1. Clean
    users = clean_users(users_df)
    buys  = clean_logs(buys_df)
    sells = clean_logs(sells_df)

    # 2. Feature engineering
    features = build_features(users, buys, sells)

    # 3. Modeling
    modeling_result, features = run_modeling(features)

    # 4. Scoring
    features = run_scoring(features)

    # 5. Health score (updates features in place)
    hs_result, features = feat_health_score(features)

    # 6. Run all 13 modules
    insights = {
        "clv":                     feat_clv(features),
        "churn_prevention":        feat_churn_prevention(features),
        "affinity":                feat_affinity(buys),
        "behavioral_segmentation": feat_behavioral_segmentation(features),
        "cart_abandonment":        feat_cart_abandonment(buys, sells),
        "seasonality":             feat_seasonality(buys),
        "price_sensitivity":       feat_price_sensitivity(buys),
        "return_prediction":       feat_return_prediction(features),
        "health_score":            hs_result,
        "engagement":              feat_engagement(features),
        "market_manipulation":     feat_market_manipulation(buys, sells),
        "liquidity_impact":        feat_liquidity_impact(buys),
        "realtime_churn":          feat_realtime_churn(features),
        "anomaly_alerts":          feat_anomaly_alerts(features, buys, sells),
        "retention_cohorts":       feat_retention_cohorts(users, buys, sells),
        "campaign_effectiveness":  feat_campaign_effectiveness(users, features),
        "predictive_segmentation": feat_predictive_segmentation(features),
        "customer_journey":        feat_customer_journey(users, buys, sells, features),
    }

    # 7. Summary KPIs
    total       = len(features)
    churn_count = int(features.get("churn", pd.Series(0)).sum())
    summary = {
        "total_users":           total,
        "churn_count":           churn_count,
        "churn_rate_pct":        round(churn_count / max(total, 1) * 100, 1),
        "avg_behavior_score":    round(float(features["behavior_score"].mean()), 1),
        "avg_health_score":      round(float(features["health_score"].mean()), 1),
        "total_buy_volume":      round(float(buys["value"].sum()), 2),
        "total_sell_volume":     round(float(sells["value"].sum()), 2),
        "avg_net_profit":        round(float(features.get("net_profit", pd.Series(0)).mean()), 2),
        "active_users":          insights["engagement"]["active"],
        "dormant_users":         insights["engagement"]["dormant"],
        "wash_trading_suspects": insights["market_manipulation"]["wash_trading_count"],
        "at_risk_realtime":      insights["realtime_churn"]["at_risk_count"],
        "anomaly_alert_count":   insights["anomaly_alerts"].get("anomaly_user_count", 0),
        "cohort_count":          len(insights["retention_cohorts"].get("cohort_sizes", {})),
    }

    insights["auto_insights"] = feat_auto_insights(summary, insights)

    # 8. Per-user score table
    keep_cols = [c for c in [
        "buy_frequency","sell_frequency","avg_buy_amount","total_buy_vol",
        "total_sell_vol","net_profit","active_days","inactive_periods",
        "behavior_score","health_score","cluster","churn","churn_proba",
        "risk_score","login_count","country","age","gender",
    ] if c in features.columns]

    user_table = (
        features[keep_cols]
        .round(3)
        .head(200)
        .reset_index()
        .rename(columns={"index": "user_id"})
        .to_dict(orient="records")
    )

    return {
        "summary":     summary,
        "modeling":    modeling_result,
        "insights":    insights,
        "user_scores": user_table,
    }
