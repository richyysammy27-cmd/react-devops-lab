import React, { useCallback, useEffect, useState } from 'react';

const ECHO_PRESETS = [
  { label: 'Ping Check', payload: { ping: 'leos-lab', mode: 'smoke-test' } },
  { label: 'Observatory Telemetry', payload: { channel: 'orbital', active: true } },
  { label: 'Lab Note', payload: { note: 'Hello from Leo\'s Lab Admin Console' } },
];

export default function AdminDashboard({ apiBase, onClose }) {
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem('leos_lab_admin_token') || '');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [apiOnline, setApiOnline] = useState(false);
  const [healthMeta, setHealthMeta] = useState(null);
  const [visitors, setVisitors] = useState([]);
  const [validatedUsers, setValidatedUsers] = useState([]);
  const [activeDataset, setActiveDataset] = useState('visitors');
  const [rawJson, setRawJson] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [echoInput, setEchoInput] = useState(JSON.stringify(ECHO_PRESETS[0].payload, null, 2));
  const [echoResult, setEchoResult] = useState('');
  const [echoLoading, setEchoLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const checkHealth = useCallback(async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${apiBase}/health`, { signal: controller.signal });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      setHealthMeta(data);
      setApiOnline(res.ok && data.status !== 'offline');
    } catch {
      setApiOnline(false);
    }
  }, [apiBase]);

  const loadAdminRecords = useCallback(
    async (tokenToUse) => {
      if (!tokenToUse) return;
      setLoadingData(true);
      setDataError('');
      try {
        const headers = { Authorization: `Bearer ${tokenToUse}` };
        const [vRes, uRes] = await Promise.all([
          fetch(`${apiBase}/visitors`, { headers }),
          fetch(`${apiBase}/validated-users`, { headers }),
        ]);

        if (vRes.status === 401 || uRes.status === 401) {
          sessionStorage.removeItem('leos_lab_admin_token');
          setAdminToken('');
          setAuthError('Admin session expired or invalid. Please sign in again.');
          return;
        }

        const vData = await vRes.json().catch(() => ({}));
        const uData = await uRes.json().catch(() => ({}));

        if (!vRes.ok || !uRes.ok) {
          setDataError(vData.error || uData.error || 'Failed to load admin records.');
          return;
        }

        setVisitors(Array.isArray(vData.visitors) ? vData.visitors : []);
        setValidatedUsers(Array.isArray(uData.validated_users) ? uData.validated_users : []);
      } catch {
        setDataError('Unable to reach server while loading records.');
      } finally {
        setLoadingData(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    checkHealth();
    if (adminToken) {
      loadAdminRecords(adminToken);
    }
  }, [checkHealth, adminToken, loadAdminRecords]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (authLoading) return;
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(`${apiBase}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid credentials');
        return;
      }
      sessionStorage.setItem('leos_lab_admin_token', data.token);
      setAdminToken(data.token);
      setPassword('');
      await checkHealth();
      await loadAdminRecords(data.token);
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('leos_lab_admin_token');
    setAdminToken('');
    setVisitors([]);
    setValidatedUsers([]);
    onClose();
  };

  const runEcho = async (customPayload) => {
    if (echoLoading) return;
    setEchoLoading(true);
    setEchoResult('');
    try {
      const parsed =
        typeof customPayload === 'string' ? JSON.parse(customPayload) : customPayload;
      const res = await fetch(`${apiBase}/echo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json().catch(() => ({}));
      setEchoResult(JSON.stringify(data, null, 2));
      setApiOnline(res.ok);
    } catch (err) {
      setEchoResult(
        JSON.stringify(
          { error: err instanceof SyntaxError ? 'Invalid JSON payload' : 'Echo request failed' },
          null,
          2
        )
      );
    } finally {
      setEchoLoading(false);
    }
  };

  const activeData = activeDataset === 'visitors' ? visitors : validatedUsers;

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(activeData, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="auth-stage">
        <div className="auth-card">
          <div className="brand-lockup">
            <span className="brand-script">Leo&apos;s</span>
            <span className="brand-serif">Lab</span>
          </div>
          <h2 className="auth-heading">Admin Console Sign-In</h2>
          <p className="auth-copy">
            Enter your admin password to inspect visitor logs, validated users, and API health.
          </p>

          <form onSubmit={handleAdminLogin}>
            <div className="field-group">
              <label className="field-label" htmlFor="admin-password">
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                className="input-control"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
              />
            </div>

            {authError && <div className="alert-error">{authError}</div>}

            <div className="btn-row">
              <button type="submit" className="btn-primary" disabled={authLoading}>
                {authLoading ? 'Verifying...' : 'Unlock Console'}
              </button>
              <button type="button" className="btn-secondary" onClick={onClose} disabled={authLoading}>
                Back
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div>
          <div className="brand-lockup">
            <span className="brand-script">Leo&apos;s</span>
            <span className="brand-serif">Lab</span>
          </div>
          <p className="auth-copy" style={{ margin: '4px 0 0' }}>
            Admin Console &bull; DB: <span className="mono">{healthMeta?.database || 'checking'}</span>
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className={`status-pill ${apiOnline ? 'online' : 'offline'}`}>
            {apiOnline ? 'API STATUS: ONLINE' : 'API STATUS: OFFLINE'}
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              checkHealth();
              loadAdminRecords(adminToken);
            }}
            disabled={loadingData}
          >
            {loadingData ? 'Refreshing...' : 'Refresh'}
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Exit Console
          </button>
          <button type="button" className="btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-label">Total Visitors</div>
          <div className="stat-value">{visitors.length}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Validated Users</div>
          <div className="stat-value">{validatedUsers.length}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Backend Version</div>
          <div className="stat-value mono" style={{ fontSize: '1.15rem', marginTop: 8 }}>
            {healthMeta?.version || '1.0.0'}
          </div>
        </div>
      </div>

      <div className="tab-strip">
        <button
          type="button"
          className={`pill-tab ${activeDataset === 'visitors' ? 'active' : ''}`}
          onClick={() => setActiveDataset('visitors')}
        >
          Visitors ({visitors.length})
        </button>
        <button
          type="button"
          className={`pill-tab ${activeDataset === 'validated' ? 'active' : ''}`}
          onClick={() => setActiveDataset('validated')}
        >
          Validated Users ({validatedUsers.length})
        </button>
        <button
          type="button"
          className={`pill-tab ${rawJson ? 'active' : ''}`}
          onClick={() => setRawJson((prev) => !prev)}
        >
          {rawJson ? 'Table View' : 'Raw JSON'}
        </button>
        <button type="button" className="pill-tab" onClick={handleCopyJson}>
          {copied ? 'Copied JSON!' : 'Copy JSON'}
        </button>
      </div>

      {dataError && <div className="alert-error">{dataError}</div>}

      {rawJson ? (
        <pre className="json-box">{JSON.stringify(activeData, null, 2)}</pre>
      ) : (
        <div className="data-table-wrap">
          <table className="lab-table">
            <thead>
              {activeDataset === 'visitors' ? (
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Checked In (UTC)</th>
                </tr>
              ) : (
                <tr>
                  <th>ID</th>
                  <th>Visitor ID</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Validated At (UTC)</th>
                </tr>
              )}
            </thead>
            <tbody>
              {activeData.length === 0 ? (
                <tr>
                  <td colSpan={activeDataset === 'visitors' ? 3 : 6} style={{ color: 'var(--text-muted)' }}>
                    No records yet.
                  </td>
                </tr>
              ) : activeDataset === 'visitors' ? (
                activeData.map((row) => (
                  <tr key={row.id}>
                    <td className="mono">#{row.id}</td>
                    <td>{row.name}</td>
                    <td className="mono">{row.checked_in_at}</td>
                  </tr>
                ))
              ) : (
                activeData.map((row) => (
                  <tr key={row.id}>
                    <td className="mono">#{row.id}</td>
                    <td className="mono">{row.visitor_id ?? '—'}</td>
                    <td>{row.name}</td>
                    <td>{row.gender}</td>
                    <td className="mono">{row.phone}</td>
                    <td className="mono">{row.validated_at}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="echo-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <strong>Quick Echo (/echo)</strong>
          <div className="preset-row" style={{ marginBottom: 0 }}>
            {ECHO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="btn-ghost"
                style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '5px 10px', fontSize: 12 }}
                onClick={() => {
                  const formatted = JSON.stringify(preset.payload, null, 2);
                  setEchoInput(formatted);
                  runEcho(preset.payload);
                }}
                disabled={echoLoading}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group" style={{ marginTop: 10 }}>
          <textarea
            rows={3}
            className="input-control mono"
            style={{ fontSize: 13 }}
            value={echoInput}
            onChange={(e) => setEchoInput(e.target.value)}
            aria-label="Echo JSON payload"
          />
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto' }}
          onClick={() => runEcho(echoInput)}
          disabled={echoLoading}
        >
          {echoLoading ? 'Sending...' : 'POST /echo'}
        </button>

        {echoResult && (
          <pre className="json-box" style={{ marginTop: 12 }}>
            {echoResult}
          </pre>
        )}
      </div>
    </div>
  );
}
