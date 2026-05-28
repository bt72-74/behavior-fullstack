"""
advanced_features.py
New 7 features: RFM, Lookalike, Cohort Comparison, Forecasting, Custom Alerts, Detail Cards
"""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta


# ══════════════════════════════════════════════════════════════════════════════
# 1. RFM ANALYSIS (Recency, Frequency, Monetary)
# ══════════════════════════════════════════════════════════════════════════════
def feat_rfm_analysis(features: pd.DataFrame, buys: pd.DataFrame) -> dict:
    """
    RFM Segmentation: Recency, Frequency, Monetary
    Returns: RFM scores for all users and segmentation
    """
    users = features.copy()
    users = users.reset_index()
    
    if "user_id" not in users.columns:
        users.rename(columns={0: "user_id"}, inplace=True)
    
    # Recency: days since last purchase
    buys_copy = buys.copy()
    buys_copy["timestamp"] = pd.to_datetime(buys_copy.get("timestamp", pd.NaT), errors="coerce")
    if buys_copy["timestamp"].notna().any():
        last_purchase = buys_copy.groupby("user_id")["timestamp"].max()
        now = datetime.now()
        recency = (now - last_purchase).dt.days
    else:
        recency = pd.Series(999, index=users["user_id"])
    
    # Frequency: number of purchases
    frequency = buys_copy.groupby("user_id").size()
    
    # Monetary: total purchase amount
    monetary = buys_copy.groupby("user_id")["value"].sum() if "value" in buys_copy.columns else buys_copy.groupby("user_id")["amount"].sum()
    
    rfm_df = pd.DataFrame({
        "user_id": users["user_id"],
        "recency": recency.reindex(users["user_id"]).fillna(999).astype(int),
        "frequency": frequency.reindex(users["user_id"]).fillna(0).astype(int),
        "monetary": monetary.reindex(users["user_id"]).fillna(0).astype(float).round(2),
    })
    
    # RFM Scoring (1-5 scale)
    rfm_df["r_score"] = pd.qcut(rfm_df["recency"], 5, labels=[5, 4, 3, 2, 1], duplicates="drop").astype(int)
    rfm_df["f_score"] = pd.qcut(rfm_df["frequency"].rank(method="first"), 5, labels=[1, 2, 3, 4, 5], duplicates="drop").astype(int)
    rfm_df["m_score"] = pd.qcut(rfm_df["monetary"].rank(method="first"), 5, labels=[1, 2, 3, 4, 5], duplicates="drop").astype(int)
    
    rfm_df["rfm_score"] = rfm_df["r_score"] + rfm_df["f_score"] + rfm_df["m_score"]
    
    # Segmentation
    def segment_rfm(row):
        score = row["rfm_score"]
        if score >= 13:
            return "Champions"
        elif score >= 10:
            return "Loyal Customers"
        elif score >= 7:
            return "At Risk"
        else:
            return "Lost"
    
    rfm_df["segment"] = rfm_df.apply(segment_rfm, axis=1)
    
    segment_counts = rfm_df["segment"].value_counts().to_dict()
    
    return {
        "rfm_table": rfm_df[["user_id", "recency", "frequency", "monetary", "rfm_score", "segment"]].head(100).to_dict(orient="records"),
        "segment_counts": segment_counts,
        "avg_rfm_score": round(float(rfm_df["rfm_score"].mean()), 1),
    }


# ══════════════════════════════════════════════════════════════════════════════
# 2. LOOKALIKE AUDIENCE
# ══════════════════════════════════════════════════════════════════════════════
def feat_lookalike_audience(features: pd.DataFrame) -> dict:
    """
    Find users similar to top performers (high behavior & health scores)
    """
    users = features.copy().reset_index()
    
    # Top performers: high behavior & health scores
    if "behavior_score" not in users.columns or "health_score" not in users.columns:
        return {"error": "Missing behavior_score or health_score"}
    
    top_performers = users[
        (users["behavior_score"] >= users["behavior_score"].quantile(0.75)) &
        (users["health_score"] >= users["health_score"].quantile(0.75))
    ]
    
    if top_performers.empty:
        return {"top_performers": 0, "lookalikes": []}
    
    top_avg = top_performers[["behavior_score", "health_score", "buy_frequency", "avg_buy_amount"]].mean()
    
    # Calculate similarity score using Euclidean distance
    cols = ["behavior_score", "health_score", "buy_frequency", "avg_buy_amount"]
    for col in cols:
        if col not in users.columns:
            users[col] = 0
    
    users_norm = users[cols].fillna(0)
    top_norm = top_avg
    
    distances = np.sqrt(((users_norm - top_norm) ** 2).sum(axis=1))
    similarity = 100 / (1 + distances)
    
    lookalikes = users[similarity >= similarity.quantile(0.7)].copy()
    lookalikes["similarity_score"] = (similarity[lookalikes.index] * 100).round(1)
    
    return {
        "top_performers_count": len(top_performers),
        "lookalike_count": len(lookalikes),
        "lookalike_users": lookalikes[["user_id", "behavior_score", "health_score", "similarity_score"]].head(50).to_dict(orient="records"),
    }


# ══════════════════════════════════════════════════════════════════════════════
# 3. COHORT COMPARISON
# ══════════════════════════════════════════════════════════════════════════════
def feat_cohort_comparison(features: pd.DataFrame, buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """
    Compare metrics across different cohorts (by join month, geography, etc.)
    """
    users = features.copy().reset_index()
    
    if "country" not in users.columns or "age" not in users.columns:
        return {"error": "Missing country or age"}
    
    # Cohort by country
    country_cohort = users.groupby("country").agg({
        "behavior_score": "mean",
        "health_score": "mean",
        "churn": "mean",
        "user_id": "count"
    }).round(2)
    
    country_cohort.columns = ["avg_behavior_score", "avg_health_score", "churn_rate", "user_count"]
    country_cohort["churn_rate"] = (country_cohort["churn_rate"] * 100).round(1)
    
    # Cohort by age group
    users["age_group"] = pd.cut(users["age"], bins=[0, 25, 35, 45, 55, 100], labels=["<25", "25-35", "35-45", "45-55", "55+"])
    age_cohort = users.groupby("age_group").agg({
        "behavior_score": "mean",
        "health_score": "mean",
        "churn": "mean",
        "user_id": "count"
    }).round(2)
    
    age_cohort.columns = ["avg_behavior_score", "avg_health_score", "churn_rate", "user_count"]
    age_cohort["churn_rate"] = (age_cohort["churn_rate"] * 100).round(1)
    
    return {
        "by_country": country_cohort.reset_index().to_dict(orient="records"),
        "by_age_group": age_cohort.reset_index().to_dict(orient="records"),
    }


# ══════════════════════════════════════════════════════════════════════════════
# 4. FORECASTING (Basic Trend Projection)
# ══════════════════════════════════════════════════════════════════════════════
def feat_forecasting(buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """
    Simple 6-month trend projection using linear regression
    """
    buys = buys.copy()
    buys["timestamp"] = pd.to_datetime(buys.get("timestamp", pd.NaT), errors="coerce")
    
    if buys["timestamp"].isna().all():
        return {"error": "No valid timestamps"}
    
    # Monthly volume
    buys["month"] = buys["timestamp"].dt.to_period("M").astype(str)
    monthly = buys.groupby("month")["value"].sum().reset_index()
    monthly.columns = ["month", "volume"]
    
    if len(monthly) < 2:
        return {"error": "Insufficient data"}
    
    # Simple linear trend
    x = np.arange(len(monthly))
    y = monthly["volume"].values
    
    z = np.polyfit(x, y, 1)  # Linear fit
    p = np.poly1d(z)
    
    # Project next 6 months
    future_x = np.arange(len(monthly), len(monthly) + 6)
    future_volume = p(future_x)
    
    last_month = monthly["month"].iloc[-1]
    forecast = []
    for i, vol in enumerate(future_volume):
        forecast.append({
            "month": f"Forecast+{i+1}",
            "projected_volume": round(float(vol), 2)
        })
    
    return {
        "historical_months": len(monthly),
        "avg_monthly_volume": round(float(y.mean()), 2),
        "trend_slope": round(float(z[0]), 2),
        "forecast": forecast,
    }


# ══════════════════════════════════════════════════════════════════════════════
# 5. CUSTOM ALERTS SCHEMA
# ══════════════════════════════════════════════════════════════════════════════
def feat_custom_alerts(features: pd.DataFrame) -> dict:
    """
    Predefined alert rules that can be customized
    """
    alerts = [
        {
            "id": "high_churn_risk",
            "name": "High Churn Risk",
            "description": "Alert when churn probability > 70%",
            "metric": "churn_proba",
            "threshold": 0.7,
            "condition": "greater_than",
            "user_count": int((features["churn_proba"] > 0.7).sum()) if "churn_proba" in features.columns else 0,
        },
        {
            "id": "low_health_score",
            "name": "Low Health Score",
            "description": "Alert when health score < 40",
            "metric": "health_score",
            "threshold": 40,
            "condition": "less_than",
            "user_count": int((features["health_score"] < 40).sum()) if "health_score" in features.columns else 0,
        },
        {
            "id": "inactive_user",
            "name": "Inactive User",
            "description": "Alert when inactive for > 30 days",
            "metric": "inactive_days",
            "threshold": 30,
            "condition": "greater_than",
            "user_count": int((features["inactive_days"] > 30).sum()) if "inactive_days" in features.columns else 0,
        },
    ]
    
    return {
        "predefined_alerts": alerts,
        "total_active_alerts": len(alerts),
    }


# ══════════════════════════════════════════════════════════════════════════════
# 6. USER DETAIL CARD
# ══════════════════════════════════════════════════════════════════════════════
def feat_user_details(user_id: str, features: pd.DataFrame, buys: pd.DataFrame, sells: pd.DataFrame) -> dict:
    """
    Get detailed profile for a single user
    """
    user_id = str(user_id)
    
    if user_id not in features.index:
        return {"error": f"User {user_id} not found"}
    
    user = features.loc[user_id]
    user_buys = buys[buys["user_id"] == user_id]
    user_sells = sells[sells["user_id"] == user_id]
    
    return {
        "user_id": user_id,
        "behavior_score": float(user.get("behavior_score", 0)),
        "health_score": float(user.get("health_score", 0)),
        "churn_risk": float(user.get("churn_proba", 0)),
        "buy_count": int(user.get("buy_frequency", 0)),
        "sell_count": int(user.get("sell_frequency", 0)),
        "total_profit": float(user.get("net_profit", 0)),
        "active_days": int(user.get("active_days", 0)),
        "inactive_days": int(user.get("inactive_days", 0)),
        "country": user.get("country", "Unknown"),
        "age": int(user.get("age", 0)),
        "cluster": int(user.get("cluster", -1)),
        "segment": user.get("segment", "Unknown"),
        "recent_transactions": {
            "buys": len(user_buys),
            "sells": len(user_sells),
        },
        "recommendations": _generate_recommendations(user),
    }


def _generate_recommendations(user) -> list:
    """Generate personalized recommendations based on user profile"""
    recs = []
    
    if user.get("churn_proba", 0) > 0.7:
        recs.append("High churn risk - consider re-engagement campaign")
    
    if user.get("health_score", 0) < 40:
        recs.append("Low health score - review account activity")
    
    if user.get("buy_frequency", 0) == 0:
        recs.append("No purchase history - encourage first purchase")
    
    if user.get("buy_frequency", 0) > 10 and user.get("health_score", 0) > 60:
        recs.append("High-value customer - consider VIP program")
    
    return recs if recs else ["Account appears healthy and active"]


# ══════════════════════════════════════════════════════════════════════════════
# 7. EXPORT FORMATTER
# ══════════════════════════════════════════════════════════════════════════════
def format_for_export(data: dict, format_type: str = "csv") -> str:
    """
    Format analysis results for export (CSV/JSON/TXT)
    Returns formatted string
    """
    if format_type == "json":
        import json
        return json.dumps(data, indent=2, default=str)
    
    elif format_type == "csv":
        # Format summary as CSV
        lines = ["Behavior Analytics Report", "Generated at: " + datetime.now().isoformat()]
        
        summary = data.get("summary", {})
        for key, value in summary.items():
            lines.append(f"{key},{value}")
        
        return "\n".join(lines)
    
    elif format_type == "txt":
        lines = ["=" * 60, "BEHAVIOR ANALYTICS REPORT", "=" * 60]
        summary = data.get("summary", {})
        
        for key, value in summary.items():
            lines.append(f"{key.replace('_', ' ').title()}: {value}")
        
        return "\n".join(lines)
    
    return str(data)
