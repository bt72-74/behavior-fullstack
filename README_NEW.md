# ⬡ BehaviorEngine — Customer Behavior Analytics (Full Stack)

این پروژه یک پلتفرم تحلیل رفتار مشتری است که با **بک‌اند FastAPI (Python)** و **فرانت‌اند React/Vite** ساخته شده است. سیستم داده‌های کاربران و لاگ‌های خرید/فروش را می‌گیرد، pipeline تحلیلی را اجرا می‌کند و در نهایت یک گزارش کامل شامل:

- پاک‌سازی و نرمال‌سازی داده‌ها
- مهندسی ویژگی‌های رفتاری
- مدل‌سازی (خوشه‌بندی + پیش‌بینی ریسک)
- امتیازدهی رفتاری و سلامت مشتری
- ماژول‌های بینش (insights)
- APIهای جزئیات و خروجی قابل دانلود

را برمی‌گرداند.

---

## ساختار پروژه

```text
behavior-fullstack/
├── backend/
│   ├── main.py                 ← FastAPI endpoints
│   └── core/
│       ├── pipeline.py        ← pipeline کامل
│       └── advanced_features.py ← RFM/Lookalike/Cohort/Forecast/Alerts/Detail/Export
│
├── frontend/
│   └── src/
│       ├── hooks/usePipeline.js
│       └── utils/apiService.js
│
├── sample-data/
│   ├── users.csv
│   ├── buy_logs.csv
│   └── sell_logs.csv
│
└── tests/
    └── test_pipeline.py
```

---

## بک‌اند (FastAPI)

### فایل‌های مهم
- `backend/main.py`
  - تعریف endpointها
  - نگهداری cache از آخرین تحلیل در دیکشنری `last_analysis`
- `backend/core/pipeline.py`
  - اجرای گام‌های اصلی: `clean → feature_engineering → modeling → scoring → insights`
- `backend/core/advanced_features.py`
  - تولید جزئیات: `RFM`, `Lookalike`, `Cohort Comparison`, `Forecast`, `Custom Alerts`, `User Detail`, `Export formatter`

### Endpointهای اصلی

| Method | Path | توضیح |
|---|---|---|
| GET | `/health` | چک سلامت سرویس |
| POST | `/analyze/csv` | آپلود ۳ فایل CSV و دریافت گزارش کامل |
| POST | `/analyze/db` | اتصال به دیتابیس و دریافت گزارش کامل |
| GET | `/detail/rfm` | جزئیات RFM |
| GET | `/detail/lookalike` | جزئیات Lookalike |
| GET | `/detail/cohort-comparison` | مقایسه cohortها |
| GET | `/detail/forecast` | پیش‌بینی ۶ ماه آینده |
| GET | `/detail/alerts` | هشدارهای آماده |
| GET | `/detail/user/{user_id}` | پروفایل یک کاربر |
| GET | `/export/{format_type}` | خروجی CSV/JSON/TXT |

> نکته: endpointهای `/detail/*` به داده‌ی `last_analysis` وابسته‌اند؛ یعنی بعد از `POST /analyze/*` قابل استفاده‌اند.

---

## فرانت‌اند (React)

- `frontend/src/hooks/usePipeline.js`
  - مدیریت state و نمایش progress استپ‌ها
  - اجرای pipeline از طریق آپلود CSV یا اتصال DB
- `frontend/src/utils/apiService.js`
  - فراخوانی endpointهای بک‌اند: `analyzeCSV`, `analyzeDB`, `pingBackend`

---

## فیچرها و نحوه عملکرد Pipeline

Pipeline در `backend/core/pipeline.py` اجرا می‌شود:

### 1) Clean (پاک‌سازی داده‌ها)
- `clean_users`
  - normalize نام ستون‌ها
  - تضمین وجود/تبدیل `user_id`
  - تبدیل ستون‌های عددی و مدیریت missing value
  - حذف duplicate بر اساس `user_id`
- `clean_logs`
  - تضمین ستون‌های کلیدی مثل `user_id`, `amount`, `price`, `timestamp`, `symbol`
  - ساخت ستون `value = amount * price`
  - تبدیل timestamp به datetime

### 2) Feature Engineering (استخراج ویژگی‌ها)
در `build_features`:
- از روی `buys` و `sells` ویژگی‌های آماری ساخته می‌شود:
  - فراوانی خرید/فروش، میانگین مبلغ، diversity نمادها، حجم کل
- از روی timestamp ویژگی‌های زمانی ساخته می‌شود:
  - `active_days`, `inactive_periods`, `sell_timing`
- از روی قیمت و ارزش معامله سود محاسبه می‌شود:
  - `net_profit`, `profit_ratio`
- در نهایت ویژگی‌ها با متادیتای کاربر merge می‌گردند.

### 3) Modeling (خوشه‌بندی + پیش‌بینی ریسک)
- **KMeans** برای سگمنت‌بندی (`cluster` و `segments`)
- تعیین برچسب ریزش (`churn`):
  - بر اساس `inactive_periods` یا ستون `churn_flag`
- **Logistic Regression** → `logistic_accuracy`
- **Random Forest** → `rf_accuracy` و تولید `churn_proba`

### 4) Scoring (امتیازدهی رفتاری)
در `run_scoring` چند مولفه نرمال‌سازی می‌شود و با وزن‌دهی ترکیب می‌گردد تا:
- `behavior_score` در بازه ۰ تا ۱۰۰ تولید شود.

### 5) Insights Modules (بینش‌های تحلیلی)
این بخش در pipeline با چندین ماژول تولید می‌شود و خروجی آن در کلید `insights` قرار می‌گیرد.

فیچرهای اصلی:
- **CLV**: میانگین/کل و top کاربران
- **Churn Prevention**: تعداد کاربران در معرض ریزش
- **Affinity**: جفت نمادهای پرتکرار (co-occurrence)
- **Behavioral Segmentation**: تعداد هر cluster و میانگین score
- **Cart Abandonment**: خرید بدون sell (در مدل فعلی)
- **Seasonality**: حجم ماهانه/هفتگی
- **Price Sensitivity**: همبستگی price/amount برای هر نماد
- **Return Prediction**: دسته‌بندی risk بر اساس `risk_score`
- **Health Score**: ترکیب نرمال‌شده activity + سود + (ریسک ریزش)
- **Engagement**: Active / Semi-active / Dormant
- **Market Manipulation**:
  - pump&dump (رفتار زمانی در سطح نماد)
  - wash trading (overlap نمادهای خرید/فروش برای هر کاربر)
- **Liquidity Impact**: slippage index (همبستگی تغییر قیمت و حجم تجمعی)
- **Real-time Churn**: ریسک ریزش + اقدام‌های پیشنهادی

همچنین در `advanced_features.py` بینش‌های جزئی‌تر مثل:
- `RFM`, `Lookalike`, `Cohort Comparison`, `Forecast`, `Custom Alerts`, `User Detail`
تولید می‌شوند و با endpointهای `/detail/*` ارائه می‌گردند.

---

## ساختار خروجی JSON
خروجی اصلی `POST /analyze/csv` و `POST /analyze/db` شامل:

- `summary` : KPIهای کلی (churn rate، avg scores، حجم خرید/فروش، …)
- `modeling` : خروجی مدل‌ها (segments, accuracies, …)
- `insights` : خروجی ماژول‌ها
- `user_scores` : جدول امتیازدهی per-user

---

## راه‌اندازی

### بک‌اند
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- Swagger: http://localhost:8000/docs

### فرانت‌اند
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Frontend: http://localhost:5173

### تست‌ها
```bash
python tests/test_pipeline.py
```

---

## نمونه درخواست curl (CSV)

```bash
curl -X POST http://localhost:8000/analyze/csv \
  -F "users=@sample-data/users.csv" \
  -F "buys=@sample-data/buy_logs.csv" \
  -F "sells=@sample-data/sell_logs.csv" | python -m json.tool
```

