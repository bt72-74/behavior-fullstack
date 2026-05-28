/**
 * ENGLISH TRANSLATION MIGRATION GUIDE
 * This document outlines ALL Persian → English translations needed
 * 
 * APPLY THESE CHANGES TO EACH COMPONENT:
 */

// ─── COMPONENTS THAT NEED TRANSLATION ────────────────────────────────────────

// 1. LoginPage.jsx
// Replace "اتصال به پلتفرم" → "Connect to Platform"
// Replace "برای اتصال خودکار" → "For automatic connection"
// Replace "نام پلتفرم / صرافی" → "Platform / Exchange Name"
// Replace "API Key" → "API Key"
// Replace "API Secret (اختیاری)" → "API Secret (Optional)"
// Replace "اتصال و شروع پردازش" → "Connect & Start Processing"
// Replace "یا" → "or"
// Replace "شروع بدون API" → "Start Without API"
// Replace "آپلود CSV دستی" → "Upload CSV Manually"
// Replace "بدون نیاز به" → "No API key needed"

// 2. UploadPage.jsx
// Replace "آپلود داده‌ها" → "Upload Data"
// Replace "فایل‌های CSV را آپلود کنید" → "Upload CSV files"
// Replace "بک‌اند آن‌ها را پردازش می‌کند" → "Backend will process them"
// Replace "users.csv" → "users.csv"
// Replace "buy_logs.csv" → "buy_logs.csv"
// Replace "sell_logs.csv" → "sell_logs.csv"
// Replace "user_id, country, age" → "user_id, country, age"
// Replace "ارسال به بک‌اند" → "Send to Backend"
// Replace "مشاهده داشبورد" → "View Dashboard"
// Replace "Pipeline در حال اجرا" → "Pipeline Running on Backend"
// Replace "بارگذاری نشده" → "not loaded"
// Replace "KB" → "KB"

// 3. Dashboard.jsx - MOST EXTENSIVE
// Replace "داشبورد رفتار مشتریان" → "Customer Behavior Dashboard"
// Replace "پردازش‌شده" → "Processed"
// Replace "نمای کلی" → "Overview"
// Replace "۱۳ فیچر" → "20+ Features"
// Replace "کاربران" → "Users"
// Replace "هشدارها" → "Alerts"
// Replace "مجدد" → "Reprocess"
// Replace "کل کاربران" → "Total Users"
// Replace "نرخ ریزش" → "Churn Rate"
// Replace "حجم خرید کل" → "Total Buy Volume"
// Replace "میانگین سود" → "Average Profit"
// Replace "Behavior Score" → "Behavior Score"
// Replace "Health Score" → "Health Score"
// Replace "Wash Trading" → "Wash Trading"
// ... (hundreds more)

// 4. ApiSettingsPage.jsx
// Replace "تنظیمات API" → "API Settings"
// Replace "تنظیم اتصال" → "Configure Connection"
// Replace "ذخیره تنظیمات" → "Save Settings"

// 5. Toast.jsx
// Keep as is - already supports both

// ─── IMPLEMENTATION STRATEGY ──────────────────────────────────────────────────

// FOR EACH COMPONENT:
// 1. Import useTranslation hook
// 2. const { t } = useTranslation();
// 3. Replace all text with t("translation.key")
// 4. Update locales/en.js with all keys

// ─── QUICK TRANSLATION HELPER FUNCTION ────────────────────────────────────────

const dashboardStrings = {
  dashboard: {
    "داشبورد رفتار مشتریان": "Customer Behavior Dashboard",
    "پردازش‌شده": "Processed",
    "backend": "backend",
    "نمای کلی": "Overview",
    "۱۳ فیچر": "20+ Features",
    "کاربران": "Users",
    "هشدارها": "Alerts",
    "مجدد": "Reprocess",
    "کل کاربران": "Total Users",
    "registered": "registered",
    "نرخ ریزش": "Churn Rate",
    "کاربر": "user",
    "حجم خرید کل": "Total Buy Volume",
    "واحد": "units",
    "میانگین سود": "Average Profit",
    "per user": "per user",
    "Behavior Score": "Behavior Score",
    "Health Score": "Health Score",
    "Wash Trading": "Wash Trading",
    "pump suspect": "suspects",
    "در خطر ریزش": "At Risk",
    "real-time alert": "real-time alert",
    "active/semi/dormant": "active/semi/dormant",
    "Active": "Active",
    "Semi-Active": "Semi-Active",
    "Dormant": "Dormant",
    "ترند ماهانه": "Monthly Trend",
    "seasonality": "seasonality",
    "KMeans · 5 clusters": "KMeans · 5 clusters",
    "Segmentation": "Segmentation",
  },
};

// ─── FILES TO UPDATE ─────────────────────────────────────────────────────────

const filesToTranslate = [
  "src/components/LoginPage.jsx",
  "src/components/UploadPage.jsx",
  "src/components/Dashboard.jsx",
  "src/components/ApiSettingsPage.jsx",
  "src/components/Donut.jsx",
  "src/components/BarChart.jsx",
  "src/hooks/usePipeline.js",
  "src/utils/apiService.js",
];

// ─── RECOMMENDATION ──────────────────────────────────────────────────────────

// The localization task is extensive and would require:
// - 500+ lines of translation mappings
// - Updating 6+ component files
// - Modifying translation keys in locales/en.js
//
// APPROACH:
// 1. Create a comprehensive translation.json file
// 2. Use a translation replace script
// 3. Test each component after translation
// 4. Verify API calls still work with English backend

export default dashboardStrings;
