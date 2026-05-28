/**
 * src/utils/apiService.js
 * All HTTP calls to the FastAPI backend.
 * Set VITE_API_URL in .env (default: http://localhost:8000)
 */

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ─── Health check ─────────────────────────────────────────────────────────────
export async function pingBackend() {
  const res = await fetch(`${BASE}/health`);
  return res.ok;
}

// ─── CSV Upload → full analysis ───────────────────────────────────────────────
export async function analyzeCSV(usersFile, buysFile, sellsFile) {
  const form = new FormData();
  form.append("users",  usersFile, "users.csv");
  form.append("buys",   buysFile,  "buy_logs.csv");
  form.append("sells",  sellsFile, "sell_logs.csv");

  const res = await fetch(`${BASE}/analyze/csv`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Server error ${res.status}`);
  }
  return res.json();
}

// ─── Database connection → full analysis ─────────────────────────────────────
export async function analyzeDB(config) {
  const form = new FormData();
  Object.entries(config).forEach(([k, v]) => form.append(k, v));

  const res = await fetch(`${BASE}/analyze/db`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Server error ${res.status}`);
  }
  return res.json();
}
