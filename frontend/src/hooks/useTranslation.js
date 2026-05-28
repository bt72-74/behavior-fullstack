/**
 * src/hooks/useTranslation.js
 * Simple translation hook for localization
 */
import { useState } from "react";
import translations from "../locales/en.js";

export function useTranslation() {
  const [lang] = useState("en");

  const t = (key) => {
    const keys = key.split(".");
    let value = translations;
    for (const k of keys) {
      value = value?.[k];
      if (!value) return key; // Fallback to key if not found
    }
    return value;
  };

  const tp = (key, params = {}) => {
    let text = t(key);
    for (const [paramKey, paramValue] of Object.entries(params)) {
      text = text.replace(`{${paramKey}}`, paramValue);
    }
    return text;
  };

  return { t, tp, lang };
}
