/**
 * src/hooks/usePipeline.js
 * Central state hook: handles CSV upload, DB connect, and backend responses.
 */
import { useState, useCallback } from "react";
import { analyzeCSV, analyzeDB, pingBackend } from "../utils/apiService";

const PIPELINE_STEPS = [
  "پاک‌سازی داده‌ها (clean_data)",
  "ادغام جداول (merge_data)",
  "ساخت جدول رفتار کاربر (build_user_table)",
  "استخراج ویژگی‌ها (feature_engineering)",
  "مدل‌سازی KMeans + Churn (modeling)",
  "امتیازدهی رفتاری (scoring)",
  "کشف ناهنجاری و هشدارها",
  "تحلیل کوهورت و نگهداشت",
  "تحلیل اثربخشی کمپین",
  "بخش‌بندی پیش‌بینی و سفر مشتری",
  "تولید متن خودکار نگاهی سریع",
  "ساخت گزارش داشبورد",
];

export function usePipeline() {
  const [steps,       setSteps]       = useState([]);
  const [result,      setResult]      = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState(null);
  const [backendOk,   setBackendOk]   = useState(null); // null=unknown

  // Animate pipeline steps while waiting for backend
  const animateSteps = useCallback(async () => {
    setSteps([]);
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < PIPELINE_STEPS.length; i++) {
      setSteps((s) => [...s, { label: PIPELINE_STEPS[i], status: "running" }]);
      await delay(280 + Math.random() * 200);
      setSteps((s) => s.map((st, idx) => idx === i ? { ...st, status: "done" } : st));
    }
  }, []);

  // Check backend connectivity
  const checkBackend = useCallback(async () => {
    try {
      const ok = await pingBackend();
      setBackendOk(ok);
      return ok;
    } catch {
      setBackendOk(false);
      return false;
    }
  }, []);

  // Run via CSV files
  const runCSV = useCallback(async (usersFile, buysFile, sellsFile) => {
    setError(null);
    setResult(null);
    setLoading(true);

    const [data] = await Promise.all([
      analyzeCSV(usersFile, buysFile, sellsFile).catch((e) => { throw e; }),
      animateSteps(),
    ]);

    setResult(data);
    setLoading(false);
    return data;
  }, [animateSteps]);

  // Run via DB
  const runDB = useCallback(async (config) => {
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const [data] = await Promise.all([
        analyzeDB(config),
        animateSteps(),
      ]);
      setResult(data);
      setLoading(false);
      return data;
    } catch (e) {
      setError(e.message);
      setLoading(false);
      throw e;
    }
  }, [animateSteps]);

  const reset = useCallback(() => {
    setSteps([]); setResult(null); setError(null); setLoading(false);
  }, []);

  return { steps, result, loading, error, backendOk, runCSV, runDB, checkBackend, reset };
}
