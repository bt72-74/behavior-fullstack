"""
main.py  —  BehaviorEngine FastAPI Backend
Run: uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
import pandas as pd
import io
from typing import Optional
# Ensure backend package imports work whether running as `uvicorn main:app`
# or `uvicorn backend.main:app`.
# NOTE:
# This file may be executed as either:
# - `uvicorn main:app` from inside `backend/`
# - `uvicorn backend.main:app` from project root
# So we support both import layouts.
try:
    from backend.core.pipeline import run_full_pipeline
    from backend.core.advanced_features import (
        feat_rfm_analysis,
        feat_lookalike_audience,
        feat_cohort_comparison,
        feat_forecasting,
        feat_custom_alerts,
        feat_user_details,
        format_for_export,
    )
except ModuleNotFoundError:
    # When running as `uvicorn main:app`, the module root is project root,
    # so `backend` may not be importable. Fall back to local package imports.
    from core.pipeline import run_full_pipeline
    from core.advanced_features import (
        feat_rfm_analysis,
        feat_lookalike_audience,
        feat_cohort_comparison,
        feat_forecasting,
        feat_custom_alerts,
        feat_user_details,
        format_for_export,
    )

# Expose this module under the name "main" too, so `uvicorn main:app`
# can import it even if users accidentally point uvicorn at the wrong module.
import sys as _sys
_sys.modules.setdefault("main", _sys.modules[__name__])


app = FastAPI(
    title="BehaviorEngine API",
    description="Customer Behavior Machine — Advanced Analytics with 20+ ML Features",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    max_age=3600,
)

# Global cache for last analysis data
last_analysis = {
    "users": None,
    "buys": None,
    "sells": None,
    "result": None,
}


# ─── Health ──────────────────────────────────────────────────────────────────
@app.get("/", response_class=HTMLResponse)
def root():
    return """
    <html><body style="font-family:monospace;background:#04060a;color:#e8ecf4;padding:40px">
    <h1 style="color:#00e5a0">⬡ BehaviorEngine API v2</h1>
    <h2>Customer Behavior Analytics Platform</h2>
    <p><b>Main Endpoints:</b></p>
    <ul>
      <li><b>POST /analyze/csv</b> — Upload three CSV files (users, buys, sells)</li>
      <li><b>POST /analyze/db</b>  — Connect to database and analyze</li>
      <li><b>GET /detail/rfm</b>        — RFM Analysis (Recency, Frequency, Monetary)</li>
      <li><b>GET /detail/lookalike</b>  — Lookalike Audience Recommendations</li>
      <li><b>GET /detail/cohort-comparison</b> — Compare cohorts by demographics</li>
      <li><b>GET /detail/forecast</b>   — 6-month volume forecast</li>
      <li><b>GET /detail/alerts</b>     — Custom alert rules</li>
      <li><b>GET /detail/user/{user_id}</b> — Individual user profile</li>
      <li><b>GET /export/{format}</b>   — Export as CSV/JSON/TXT</li>
      <li><b>GET /docs</b>              — Swagger API documentation</li>
    </ul>
    <p style="color:#888"><i>Powered by Machine Learning | Data-Driven Insights</i></p>
    </body></html>
    """

@app.get("/health")
def health():
    return {"status": "ok", "version": "3.0.0", "message": "API is running"}


# ─── CSV Upload ───────────────────────────────────────────────────────────────
@app.post("/analyze/csv")
async def analyze_csv(
    users:  UploadFile = File(..., description="users.csv"),
    buys:   UploadFile = File(..., description="buy_logs.csv"),
    sells:  UploadFile = File(..., description="sell_logs.csv"),
):
    """
    Upload three CSV files and receive complete analysis.
    
    File Formats:
    - **users.csv**: user_id, join_date, country, age, gender, login_count, last_active, buy_count, sell_count, total_profit, avg_profit, risk_score, inactive_days, churn_flag
    - **buy_logs.csv**: user_id, amount, price, timestamp, symbol
    - **sell_logs.csv**: user_id, amount, price, timestamp, symbol
    """
    try:
        users_df = pd.read_csv(io.BytesIO(await users.read()))
        buys_df  = pd.read_csv(io.BytesIO(await buys.read()))
        sells_df = pd.read_csv(io.BytesIO(await sells.read()))
    except Exception as e:
        raise HTTPException(400, f"Error reading CSV: {e}")

    try:
        result = run_full_pipeline(users_df, buys_df, sells_df)
        # Store for later detail endpoints
        last_analysis["users"] = users_df
        last_analysis["buys"] = buys_df
        last_analysis["sells"] = sells_df
        last_analysis["result"] = result
    except Exception as e:
        raise HTTPException(500, f"Error processing: {e}")

    return JSONResponse(result)


# ─── Database Connection ──────────────────────────────────────────────────────
@app.post("/analyze/db")
async def analyze_db(
    db_type:   str = Form(..., description="mysql | postgresql | sqlite"),
    host:      str = Form("localhost"),
    port:      int = Form(3306),
    database:  str = Form(...),
    username:  str = Form(""),
    password:  str = Form(""),
    users_table: str = Form("users",    description="Users table name"),
    buys_table:  str = Form("buy_logs", description="Buys table name"),
    sells_table: str = Form("sell_logs",description="Sells table name"),
):
    """
    Connect to MySQL/PostgreSQL/SQLite database and receive complete analysis.
    """
    try:
        from sqlalchemy import create_engine

        if db_type == "mysql":
            url = f"mysql+pymysql://{username}:{password}@{host}:{port}/{database}"
        elif db_type == "postgresql":
            url = f"postgresql+psycopg2://{username}:{password}@{host}:{port}/{database}"
        elif db_type == "sqlite":
            url = f"sqlite:///{database}"
        else:
            raise HTTPException(400, "db_type must be mysql, postgresql or sqlite")

        engine = create_engine(url, connect_args={"connect_timeout": 10})

        users_df = pd.read_sql_table(users_table, engine)
        buys_df  = pd.read_sql_table(buys_table,  engine)
        sells_df = pd.read_sql_table(sells_table,  engine)

    except ImportError:
        raise HTTPException(500, "sqlalchemy not installed")
    except Exception as e:
        raise HTTPException(500, f"Database connection error: {e}")

    try:
        result = run_full_pipeline(users_df, buys_df, sells_df)
        last_analysis["users"] = users_df
        last_analysis["buys"] = buys_df
        last_analysis["sells"] = sells_df
        last_analysis["result"] = result
    except Exception as e:
        raise HTTPException(500, f"Error processing: {e}")

    return JSONResponse(result)


# ─── DETAIL FEATURE ENDPOINTS ─────────────────────────────────────────────────

@app.get("/detail/rfm")
def get_rfm_detail():
    """Get RFM Analysis details"""
    if last_analysis["users"] is None:
        return {"error": "No analysis data available. Upload CSV first."}
    
    rfm = feat_rfm_analysis(
        pd.DataFrame(last_analysis["result"]["user_scores"]).set_index("user_id"),
        last_analysis["buys"]
    )
    return rfm


@app.get("/detail/lookalike")
def get_lookalike_detail():
    """Get Lookalike Audience recommendations"""
    if last_analysis["users"] is None:
        return {"error": "No analysis data available"}
    
    features = pd.DataFrame(last_analysis["result"]["user_scores"]).set_index("user_id")
    lookalike = feat_lookalike_audience(features)
    return lookalike


@app.get("/detail/cohort-comparison")
def get_cohort_comparison_detail():
    """Compare cohorts by demographics"""
    if last_analysis["users"] is None:
        return {"error": "No analysis data available"}
    
    features = pd.DataFrame(last_analysis["result"]["user_scores"]).set_index("user_id")
    cohort = feat_cohort_comparison(features, last_analysis["buys"], last_analysis["sells"])
    return cohort


@app.get("/detail/forecast")
def get_forecast_detail():
    """Get 6-month volume forecast"""
    if last_analysis["buys"] is None:
        return {"error": "No analysis data available"}
    
    forecast = feat_forecasting(last_analysis["buys"], last_analysis["sells"])
    return forecast


@app.get("/detail/alerts")
def get_custom_alerts():
    """Get predefined alert rules"""
    if last_analysis["users"] is None:
        return {"error": "No analysis data available"}
    
    features = pd.DataFrame(last_analysis["result"]["user_scores"]).set_index("user_id")
    alerts = feat_custom_alerts(features)
    return alerts


@app.get("/detail/user/{user_id}")
def get_user_detail(user_id: str):
    """Get detailed profile for a single user"""
    if last_analysis["users"] is None:
        return {"error": "No analysis data available"}
    
    try:
        features = pd.DataFrame(last_analysis["result"]["user_scores"]).set_index("user_id")
        detail = feat_user_details(user_id, features, last_analysis["buys"], last_analysis["sells"])
        return detail
    except Exception as e:
        return {"error": str(e)}


@app.get("/export/{format_type}")
def export_analysis(format_type: str = "csv"):
    """
    Export analysis results as CSV, JSON or TXT
    Formats: csv, json, txt
    """
    if last_analysis["result"] is None:
        return {"error": "No analysis data available"}
    
    try:
        content = format_for_export(last_analysis["result"], format_type)
        
        if format_type == "csv":
            media_type = "text/csv"
            filename = "behavior_analysis.csv"
        elif format_type == "json":
            media_type = "application/json"
            filename = "behavior_analysis.json"
        else:  # txt
            media_type = "text/plain"
            filename = "behavior_analysis.txt"
        
        return StreamingResponse(
            iter([content]),
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        return {"error": str(e)}


# ─── LEGACY ENDPOINTS (REMOVED) ──────────────────────────────────────────────
# The /analyze/csv/summary endpoint has been replaced with /detail/* endpoints
# which provide more detailed insights for each feature.
