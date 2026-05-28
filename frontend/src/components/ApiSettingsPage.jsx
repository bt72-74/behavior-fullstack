import { useState } from 'react'
import { useTranslation } from '../hooks/useTranslation.js'

export default function ApiSettingsPage({ creds, onSave }) {
  const [platform, setPlatform] = useState(creds?.platform || '')
  const [apiKey,   setApiKey]   = useState(creds?.apiKey   || '')
  const [secret,   setSecret]   = useState(creds?.secret   || '')
  const [saved,    setSaved]    = useState(false)
  const { t } = useTranslation()

  const save = () => {
    onSave({ platform, apiKey, secret })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="api-page">
      <div className="page-heading">{t("settings.title")}</div>
      <div className="page-sub">// {t("settings.subtitle")}</div>

      <div className="api-form-card">
        <div className="field-group">
          <label className="field-label">{t("settings.platformLabel")}</label>
          <input
            className="field-input"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            placeholder="Nobitex / Binance…"
          />
        </div>

        <div className="field-group">
          <label className="field-label">{t("settings.apiKey")}</label>
          <input
            className="field-input"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-…"
          />
        </div>

        <div className="field-group">
          <label className="field-label">{t("settings.apiSecret")}</label>
          <input
            className="field-input"
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="…"
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={save}
          style={{ width: 'auto', padding: '12px 28px' }}
        >
          {saved ? `✓ ${t("settings.saved")}` : t("settings.saveButton")}
        </button>
      </div>
    </div>
  )
}
