/**
 * src/locales/en.js
 * English translations for entire application
 */

export const translations = {
  // ─── COMMON ──────────────────────────────────────────────────────────────
  appName: "BehaviorEngine",
  tagline: "Customer Behavior Machine v3",
  logout: "Logout",
  submit: "Submit",
  cancel: "Cancel",
  close: "Close",
  loading: "Loading...",
  error: "Error",
  success: "Success",
  delete: "Delete",
  edit: "Edit",
  save: "Save",
  download: "Download",
  export: "Export",
  details: "Details",
  back: "Back",

  // ─── HEADER ──────────────────────────────────────────────────────────────
  header: {
    uploadCSV: "Upload CSV",
    dashboard: "Dashboard",
    settings: "Settings",
    backendStatus: "Backend Status",
    backendOnline: "Backend Connected",
    backendOffline: "Backend Offline",
    backendUnknown: "Backend Unknown",
  },

  // ─── COMMON STRINGS ──────────────────────────────────────────────────────
  common: {
    or: "or",
    optional: "(Optional)",
  },

  // ─── LOGIN / WELCOME ─────────────────────────────────────────────────────
  login: {
    title: "Connect to Platform",
    subtitle: "customer_behavior_machine v2",
    description: "For automatic connection, enter your exchange API platform information. The system fetches and analyzes data.",
    platformLabel: "Platform / Exchange Name",
    platformPlaceholder: "e.g. Nobitex, Binance, KuCoin…",
    apiKey: "API Key",
    apiKeyPlaceholder: "sk-xxxxxxxxxxxxxxxx",
    apiSecret: "API Secret",
    apiSecretPlaceholder: "xxxxxxxxxxxxxxxxxxxx",
    connecting: "Connecting...",
    connectButton: "Connect & Start Processing",
    manualButton: "📂 Start Without API — Upload CSV Manually",
    manualDescription: "No API key needed - upload your CSV files and analyze",
  },

  // ─── UPLOAD PAGE ─────────────────────────────────────────────────────────
  upload: {
    title: "Upload Data",
    subtitle: "Upload CSV files — Backend will process them",
    usersLabel: "users.csv",
    usersDescription: "user_id, country, age, login_count, risk_score, inactive_days, churn_flag …",
    buysLabel: "buy_logs.csv",
    buysDescription: "user_id, amount, price, timestamp, symbol",
    sellsLabel: "sell_logs.csv",
    sellsDescription: "user_id, amount, price, timestamp, symbol",
    csvOnly: "Only CSV files are accepted",
    errorBackend: "Error connecting to backend",
    sendButton: "▶ Send to Backend and View Dashboard",
    processing: "Backend processing pipeline...",
    pipelineTitle: "🔄 Pipeline Running on Backend",
    notLoaded: "not loaded",
  },

  // ─── DASHBOARD ───────────────────────────────────────────────────────────
  dashboard: {
    title: "Customer Behavior Dashboard",
    processed: "Processed",
    backend: "backend",
    tabs: {
      overview: "Overview",
      features: "20+ Features",
      users: "Users",
      alerts: "Alerts",
    },
    reprocess: "Reprocess",
    kpi: {
      totalUsers: "Total Users",
      registered: "registered",
      churnRate: "Churn Rate",
      churnUsers: "users",
      totalBuyVolume: "Total Buy Volume",
      units: "units",
      avgProfit: "Average Profit",
      perUser: "per user",
      behaviorScore: "Behavior Score",
      behaviorScoreDesc: "Behavior Score",
      healthScore: "Health Score",
      healthScoreDesc: "User Health",
      washTrading: "Wash Trading",
      suspects: "suspects",
      atRisk: "At Risk",
      realTimeAlert: "real-time alert",
    },
    features: {
      monthlyTrend: "Monthly Trend",
      mlAccuracy: "ML Model Accuracy",
      avgCLV: "Average CLV",
      total: "total",
      anomalyAlerts: "Anomaly Alerts",
      anomalyUsers: "Anomalous Users Detected",
      clvInterpretation: "Interpretation:",
    },
  },

  // ─── FEATURES / INSIGHTS ─────────────────────────────────────────────────
  features: {
    engagement: "Engagement",
    segmentation: "active/semi/dormant",
    active: "Active",
    semiActive: "Semi-Active",
    dormant: "Dormant",
    user: "user",
    users: "users",
    
    trend: "Monthly Trend",
    seasonality: "seasonality",
    
    segmentation_title: "Segmentation",
    kmeans: "KMeans · 5 clusters",
    
    affinity: "Product Affinity",
    coOccurrence: "co-occurrence",
    
    mlModels: "ML Model Accuracy",
    modeling: "modeling",
    randomForest: "Random Forest",
    logisticRegression: "Logistic Regression",
    
    churnPrevention: "Churn Prevention",
    retention: "retention probability",
    
    liquidity: "Liquidity Impact",
    slippageIndex: "slippage index",
    
    priceElasticity: "Price Sensitivity",
    elasticity: "elasticity by symbol",
    
    cartAbandonment: "Cart Abandonment",
    rate: "abandonment rate",
    
    marketManipulation: "Market Manipulation Detection",
    riskFactors: "risk factors",
    
    clv: "Customer Lifetime Value",
    revenue: "annual revenue",
    
    returnPrediction: "Return Prediction",
    probability: "probability",
    
    anomalyAlerts: "Anomaly Detection",
    alerts: "anomalies detected",
    
    retentionCohorts: "Retention Cohorts",
    cohorts: "month cohorts",
    
    campaignEffectiveness: "Campaign Effectiveness",
    groups: "campaign groups",
    
    predictiveSegmentation: "Predictive Segmentation",
    segments: "segments",
    
    customerJourney: "Customer Journey",
    funnel: "funnel analysis",
  },

  // ─── DETAIL MODALS / CARDS ───────────────────────────────────────────────
  detailCards: {
    rfm: {
      title: "RFM Analysis",
      subtitle: "Recency, Frequency, Monetary Segmentation",
      championsCount: "Champions",
      loyalCount: "Loyal Customers",
      atRiskCount: "At Risk",
      lostCount: "Lost",
      viewDetails: "View RFM Table",
    },
    
    lookalike: {
      title: "Lookalike Audience",
      subtitle: "Users similar to top performers",
      topPerformers: "Top Performers",
      lookalikes: "Lookalike Users",
      similarityScore: "Similarity Score",
      viewList: "View Lookalike List",
    },
    
    cohortComparison: {
      title: "Cohort Comparison",
      subtitle: "Compare metrics across demographics",
      byCountry: "By Country",
      byAge: "By Age Group",
      churnRatePct: "Churn Rate %",
      viewComparison: "View Comparison",
    },
    
    forecast: {
      title: "6-Month Forecast",
      subtitle: "Projected transaction volume trend",
      avgMonthly: "Average Monthly Volume",
      trendSlope: "Trend Slope",
      months: "months",
      viewForecast: "View Forecast Chart",
    },
    
    alerts: {
      title: "Custom Alert Rules",
      subtitle: "Define and manage custom thresholds",
      highChurnRisk: "High Churn Risk",
      lowHealthScore: "Low Health Score",
      inactiveUser: "Inactive User",
      setupAlerts: "Setup Alerts",
    },
    
    userProfile: {
      title: "User Profile",
      subtitle: "Detailed customer insights",
      churnRisk: "Churn Risk",
      buyCount: "Buy Count",
      sellCount: "Sell Count",
      totalProfit: "Total Profit",
      activeDays: "Active Days",
      inactiveDays: "Inactive Days",
      cluster: "Cluster",
      recommendations: "Recommendations",
      viewProfile: "View Profile",
    },
    
    export: {
      title: "Export Analysis",
      subtitle: "Download report as CSV, JSON or TXT",
      csv: "CSV",
      json: "JSON",
      txt: "Text",
      downloadReport: "Download Report",
    },
  },

  // ─── SETTINGS PAGE ───────────────────────────────────────────────────────
  settings: {
    title: "API Settings",
    subtitle: "Manage your platform connection information",
    platformLabel: "Platform Name",
    apiKey: "API Key",
    apiSecret: "API Secret",
    saveButton: "Save Settings",
    saved: "Saved",
  },

  // ─── TOASTS / NOTIFICATIONS ──────────────────────────────────────────────
  notifications: {
    connected: "Connected to {platform}",
    pipelineComplete: "Pipeline executed successfully ✓",
    error: "Backend error",
    backendOffline: "Backend offline — Use CSV manually",
    settingsSaved: "Settings saved",
    downloadStarted: "Download started",
  },
};

export default translations;
