import { useState } from 'react'
import { useTranslation } from '../hooks/useTranslation.js'

export default function LoginPage({ onLogin, onManual }) {
  const [platform, setPlatform] = useState('')
  const [apiKey,   setApiKey]   = useState('')
  const [secret,   setSecret]   = useState('')
  const [loading,  setLoading]  = useState(false)
  const { t } = useTranslation()

  const handleConnect = async () => {
    if (!platform || !apiKey) return
    setLoading(true)
    // Simulate API auth handshake
    await new Promise((r) => setTimeout(r, 1800))
    onLogin({ platform, apiKey, secret, mode: 'api' })
    setLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Logo */}
        <div className="login-logo">
          <div className="logo-hex">⬡</div>
          <div>
            <div className="login-title">{t('appName')}</div>
            <div className="login-subtitle">{t('login.subtitle')}</div>
          </div>
        </div>

        <div className="login-heading">{t('login.title')}</div>
        <div className="login-desc">
          {t('login.description')}
        </div>

        <div className="field-group">
          <label className="field-label">{t('login.platformLabel')}</label>
          <input
            className="field-input"
            placeholder="e.g. Nobitex, Binance, KuCoin…"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label className="field-label">{t('login.apiKey')}</label>
          <input
            className="field-input"
            type="password"
            placeholder="sk-xxxxxxxxxxxxxxxx"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label className="field-label">
            {t('login.apiSecret')}{' '}
            <span style={{ color: 'var(--muted)', fontSize: '10px', textTransform: 'none' }}>
              {t('common.optional')}
            </span>
          </label>
          <input
            className="field-input"
            type="password"
            placeholder="xxxxxxxxxxxxxxxxxxxx"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={handleConnect}
          disabled={loading || !platform || !apiKey}
        >
          {loading
            ? <><span className="spinner" /> &nbsp;{t('login.connecting')}</>
            : t('login.connectButton')}
        </button>

        <div className="divider">
          <div className="divider-line" />
          <div className="divider-text">{t('common.or')}</div>
          <div className="divider-line" />
        </div>

        <button className="btn btn-ghost" onClick={onManual}>
          📂 {t('login.manualButton')}
        </button>
        <div className="mode-desc">
          {t('login.manualDescription')}
        </div>

      </div>
    </div>
  )
}
