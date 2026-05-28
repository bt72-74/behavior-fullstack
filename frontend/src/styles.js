export const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #04060a;
    --surface: #0b0e16;
    --surface2: #111520;
    --border: #1c2130;
    --accent: #00e5a0;
    --accent2: #0094ff;
    --warn: #ff6b35;
    --danger: #ff3355;
    --text: #e8ecf4;
    --muted: #5a6480;
    --font-display: 'Syne', sans-serif;
    --font-mono: 'DM Mono', monospace;
  }

  html, body, #root { height: 100%; background: var(--bg); color: var(--text); font-family: var(--font-display); }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  .noise-bg {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background-image:
      radial-gradient(ellipse 80% 60% at 15% 20%, rgba(0,229,160,0.04) 0%, transparent 60%),
      radial-gradient(ellipse 60% 80% at 85% 75%, rgba(0,148,255,0.04) 0%, transparent 60%);
  }
  .noise-bg::after {
    content: '';
    position: absolute; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='none'/%3E%3Cpath d='M0 40L40 0M-5 5L5 -5M35 45L45 35' stroke='%231c2130' stroke-width='0.5'/%3E%3C/svg%3E");
    opacity: 0.4;
  }

  /* LOGIN */
  .login-page { position: relative; z-index: 1; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
  .login-card {
    width: 480px; padding: 48px;
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 24px;
    box-shadow: 0 40px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,229,160,0.05);
    animation: slideUp 0.5s ease;
  }
  @keyframes slideUp { from { opacity:0; transform: translateY(24px); } to { opacity:1; transform: translateY(0); } }

  .login-logo { display: flex; align-items: center; gap: 12px; margin-bottom: 36px; }
  .logo-hex {
    width: 42px; height: 42px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    clip-path: polygon(50% 0%,93.3% 25%,93.3% 75%,50% 100%,6.7% 75%,6.7% 25%);
    display: flex; align-items: center; justify-content: center; font-size: 18px;
  }
  .login-title { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
  .login-subtitle { font-size: 12px; color: var(--muted); font-family: var(--font-mono); margin-top: 2px; }
  .login-heading { font-size: 28px; font-weight: 800; margin-bottom: 6px; }
  .login-desc { font-size: 14px; color: var(--muted); margin-bottom: 32px; line-height: 1.6; }

  .field-group { margin-bottom: 20px; }
  .field-label {
    display: block; font-size: 11px; font-weight: 600; letter-spacing: 1.5px;
    color: var(--muted); text-transform: uppercase; margin-bottom: 8px;
    font-family: var(--font-mono);
  }
  .field-input {
    width: 100%; padding: 12px 16px;
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 10px; color: var(--text);
    font-family: var(--font-mono); font-size: 13px;
    transition: border-color 0.2s, box-shadow 0.2s; outline: none;
  }
  .field-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(0,229,160,0.1); }
  .field-input::placeholder { color: var(--muted); }

  .divider { display: flex; align-items: center; gap: 12px; margin: 24px 0; }
  .divider-line { flex: 1; height: 1px; background: var(--border); }
  .divider-text { font-size: 11px; color: var(--muted); font-family: var(--font-mono); letter-spacing: 1px; }

  .btn {
    width: 100%; padding: 14px;
    border: none; border-radius: 10px; cursor: pointer;
    font-family: var(--font-display); font-size: 14px; font-weight: 700;
    letter-spacing: 0.5px; transition: all 0.2s;
  }
  .btn-primary { background: linear-gradient(135deg, var(--accent), #00c47a); color: #020a06; }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,229,160,0.3); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .btn-ghost { background: transparent; border: 1px solid var(--border); color: var(--text); margin-top: 12px; }
  .btn-ghost:hover { border-color: var(--muted); background: var(--surface2); }
  .mode-desc { font-size: 12px; color: var(--muted); text-align: center; line-height: 1.5; margin-top: 8px; }

  /* HEADER */
  .header {
    position: sticky; top: 0; z-index: 100;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 32px; height: 60px;
    background: rgba(4,6,10,0.85); backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
  }
  .header-left { display: flex; align-items: center; gap: 16px; }
  .header-right { display: flex; align-items: center; gap: 12px; }
  .api-badge {
    display: flex; align-items: center; gap: 6px;
    padding: 6px 12px; border-radius: 999px;
    background: var(--surface2); border: 1px solid var(--border);
    font-size: 11px; font-family: var(--font-mono); color: var(--muted);
  }
  .api-badge .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
  .badge-warn .dot { background: var(--warn); }
  .nav-btn {
    padding: 7px 16px; border-radius: 8px; border: none; cursor: pointer;
    font-family: var(--font-display); font-size: 12px; font-weight: 600;
    transition: all 0.15s; background: transparent; color: var(--muted);
  }
  .nav-btn:hover { color: var(--text); background: var(--surface2); }
  .nav-btn.active { color: var(--accent); background: rgba(0,229,160,0.08); }
  .logout-btn {
    padding: 7px 14px; border-radius: 8px;
    border: 1px solid var(--border); background: transparent;
    color: var(--muted); font-family: var(--font-mono); font-size: 11px;
    cursor: pointer; transition: all 0.15s;
  }
  .logout-btn:hover { border-color: var(--danger); color: var(--danger); }

  .main { flex: 1; position: relative; z-index: 1; }

  /* UPLOAD PAGE */
  .upload-page { max-width: 800px; margin: 0 auto; padding: 48px 24px; }
  .page-heading { font-size: 32px; font-weight: 800; margin-bottom: 8px; }
  .page-sub { font-size: 14px; color: var(--muted); margin-bottom: 40px; font-family: var(--font-mono); }

  .upload-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 32px; }
  .upload-slot {
    background: var(--surface); border: 2px dashed var(--border);
    border-radius: 16px; padding: 28px 20px; text-align: center; cursor: pointer;
    transition: all 0.2s;
  }
  .upload-slot:hover, .upload-slot.drag-over { border-color: var(--accent); background: rgba(0,229,160,0.04); }
  .upload-slot.filled { border-style: solid; border-color: var(--accent); }
  .upload-slot input { display: none; }
  .slot-icon { font-size: 28px; margin-bottom: 12px; }
  .slot-name { font-size: 13px; font-weight: 700; margin-bottom: 4px; }
  .slot-desc { font-size: 11px; color: var(--muted); font-family: var(--font-mono); line-height: 1.5; }
  .slot-file { font-size: 11px; color: var(--accent); font-family: var(--font-mono); margin-top: 8px; }
  .slot-count { font-size: 10px; color: var(--muted); font-family: var(--font-mono); }

  .upload-actions { display: flex; gap: 12px; }
  .process-btn {
    flex: 1; padding: 16px; border-radius: 12px; border: none; cursor: pointer;
    font-family: var(--font-display); font-size: 15px; font-weight: 700;
    background: linear-gradient(135deg, var(--accent), #00c47a); color: #020a06;
    transition: all 0.2s;
  }
  .process-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,229,160,0.3); }
  .process-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  /* PROGRESS */
  .progress-wrap { margin: 8px 0; }
  .progress-step {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 0; border-bottom: 1px solid var(--border);
    font-size: 13px; font-family: var(--font-mono);
  }
  .progress-step:last-child { border-bottom: none; }
  .step-icon { width: 20px; text-align: center; }
  .step-done { color: var(--accent); }
  .step-running { color: var(--accent2); animation: blink 1s infinite; }
  .step-pending { color: var(--muted); }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }

  /* DASHBOARD */
  .dashboard { max-width: 1200px; margin: 0 auto; padding: 32px 24px; }
  .dash-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 32px; }
  .dash-title { font-size: 28px; font-weight: 800; }
  .dash-meta { font-size: 12px; color: var(--muted); font-family: var(--font-mono); margin-top: 4px; }

  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
  .kpi-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 16px; padding: 20px 24px;
    animation: fadeIn 0.5s ease both;
  }
  @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
  .kpi-label { font-size: 11px; color: var(--muted); font-family: var(--font-mono); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 10px; }
  .kpi-value { font-size: 32px; font-weight: 800; letter-spacing: -1px; }
  .kpi-sub { font-size: 11px; color: var(--muted); font-family: var(--font-mono); margin-top: 4px; }
  .kpi-accent { color: var(--accent); }
  .kpi-warn { color: var(--warn); }
  .kpi-danger { color: var(--danger); }
  .kpi-blue { color: var(--accent2); }

  .dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
  .dash-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; animation: fadeIn 0.5s ease both; }
  .dash-card.full { grid-column: 1 / -1; }
  .card-title { font-size: 13px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
  .card-tag { font-size: 10px; font-family: var(--font-mono); color: var(--muted); border: 1px solid var(--border); padding: 2px 8px; border-radius: 4px; }

  /* BAR CHART */
  .bar-chart { display: flex; flex-direction: column; gap: 10px; }
  .bar-row { display: flex; align-items: center; gap: 10px; }
  .bar-label { font-size: 11px; font-family: var(--font-mono); color: var(--muted); width: 120px; flex-shrink: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bar-track { flex: 1; height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 3px; transition: width 1s ease; }
  .bar-fill.green { background: linear-gradient(90deg, var(--accent), #00c47a); }
  .bar-fill.blue { background: linear-gradient(90deg, var(--accent2), #005fa3); }
  .bar-fill.warn { background: linear-gradient(90deg, var(--warn), #cc4400); }
  .bar-fill.red { background: linear-gradient(90deg, var(--danger), #cc0033); }
  .bar-val { font-size: 11px; font-family: var(--font-mono); color: var(--text); width: 60px; text-align: right; }

  /* TABLE */
  .data-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .data-table th { text-align: left; padding: 10px 12px; font-family: var(--font-mono); font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); border-bottom: 1px solid var(--border); }
  .data-table td { padding: 10px 12px; border-bottom: 1px solid rgba(28,33,48,0.5); font-family: var(--font-mono); }
  .data-table tr:hover td { background: var(--surface2); }
  .data-table tr:last-child td { border-bottom: none; }

  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-family: var(--font-mono); font-weight: 600; }
  .badge-green { background: rgba(0,229,160,0.15); color: var(--accent); }
  .badge-red { background: rgba(255,51,85,0.15); color: var(--danger); }
  .badge-warn { background: rgba(255,107,53,0.15); color: var(--warn); }
  .badge-blue { background: rgba(0,148,255,0.15); color: var(--accent2); }
  .badge-muted { background: var(--surface2); color: var(--muted); }

  .alert-box { border-radius: 12px; padding: 16px 20px; margin-bottom: 12px; display: flex; align-items: flex-start; gap: 12px; font-size: 13px; line-height: 1.6; }
  .alert-warn { background: rgba(255,107,53,0.1); border: 1px solid rgba(255,107,53,0.2); }
  .alert-info { background: rgba(0,148,255,0.1); border: 1px solid rgba(0,148,255,0.2); }
  .alert-success { background: rgba(0,229,160,0.1); border: 1px solid rgba(0,229,160,0.2); }

  .engage-bars { display: flex; flex-direction: column; gap: 14px; }
  .engage-row { display: flex; flex-direction: column; gap: 4px; }
  .engage-head { display: flex; justify-content: space-between; font-size: 12px; }
  .engage-name { font-weight: 600; }
  .engage-pct { font-family: var(--font-mono); color: var(--muted); font-size: 11px; }
  .engage-track { height: 8px; background: var(--border); border-radius: 4px; overflow: hidden; }
  .engage-fill { height: 100%; border-radius: 4px; }

  .spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid rgba(0,229,160,0.3); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.7s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .score-ring-wrap { display: flex; align-items: center; gap: 20px; }
  .score-ring { position: relative; width: 80px; height: 80px; }
  .score-ring svg { transform: rotate(-90deg); }
  .score-ring-text { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .score-ring-num { font-size: 20px; font-weight: 800; }
  .score-ring-lbl { font-size: 9px; color: var(--muted); font-family: var(--font-mono); }

  .insight-section { margin-bottom: 20px; }
  .insight-card { background: var(--surface2); border: 1px solid var(--border); border-radius: 12px; padding: 16px; font-size: 13px; line-height: 1.7; color: var(--text); }
  .insight-card strong { color: var(--accent); }

  .api-page { max-width: 560px; margin: 0 auto; padding: 48px 24px; }
  .api-form-card { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 36px; }

  .toast {
    position: fixed; bottom: 28px; right: 28px; z-index: 9999;
    padding: 14px 20px; border-radius: 12px;
    font-size: 13px; font-family: var(--font-mono);
    background: var(--surface2); border: 1px solid var(--border);
    box-shadow: 0 20px 40px rgba(0,0,0,0.4);
    animation: toastIn 0.3s ease;
    display: flex; align-items: center; gap: 8px;
  }
  .toast.success { border-color: var(--accent); }
  .toast.error { border-color: var(--danger); }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
`
