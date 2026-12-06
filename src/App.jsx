import React, { Suspense, useCallback, useEffect, useState } from 'react';
import KaleidoscopeCanvas from './components/KaleidoscopeCanvas';
import StarIgnition from './components/StarIgnition';
import AdminDashboard from './components/AdminDashboard';
import './styles.css';

const Mainpage = React.lazy(() => import('./components/Mainpage'));

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://devops-starter-lab.onrender.com'
).replace(/\/+$/, '');

const STORAGE_KEY = 'leos_lab_returning_user_v1';
const USER_TOKEN_KEY = 'leos_lab_user_token_v1';

function readSavedUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.name === 'string' && parsed.name.trim()) {
      return {
        id: parsed.id ?? null,
        name: parsed.name.trim(),
        phone: parsed.phone || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [adminOpen, setAdminOpen] = useState(false);

  // Flow stages: 'checkin' | 'validate' | 'returning_login' | 'igniting' | 'main'
  const [stage, setStage] = useState(() => (readSavedUser() ? 'returning_login' : 'checkin'));
  const [savedUser, setSavedUser] = useState(() => readSavedUser());
  const [activeUser, setActiveUser] = useState(null);

  // Check-in step state
  const [visitorName, setVisitorName] = useState('');
  const [visitorRecord, setVisitorRecord] = useState(null);
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [checkinError, setCheckinError] = useState('');

  // Validate step state
  const [gender, setGender] = useState('Male');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [validateLoading, setValidateLoading] = useState(false);
  const [validateError, setValidateError] = useState('');

  // Returning user login state
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  const persistReturningUser = (userObj, token) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          id: userObj.id ?? null,
          name: userObj.name,
          phone: userObj.phone || '',
        })
      );
      if (token) {
        sessionStorage.setItem(USER_TOKEN_KEY, token);
      }
    } catch {
      // Ignore storage quota/privacy mode errors
    }
    setSavedUser({
      id: userObj.id ?? null,
      name: userObj.name,
      phone: userObj.phone || '',
    });
  };

  const handleCheckinSubmit = async (e) => {
    e.preventDefault();
    if (checkinLoading) return;
    const trimmed = visitorName.trim();
    if (!trimmed) {
      setCheckinError('Please enter your name.');
      return;
    }

    setCheckinLoading(true);
    setCheckinError('');
    try {
      const res = await fetch(`${API_BASE}/visitors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCheckinError(data.error || 'Could not complete check-in.');
        return;
      }
      setVisitorRecord(data.visitor || { name: trimmed });
      setStage('name-anim');
      setTimeout(() => {
        setStage('validate');
      }, 1400);
      return;
    } catch {
      setCheckinError('Unable to reach server. Please try again');
    } finally {
      setCheckinLoading(false);
    }
  };

  const handleValidateSubmit = async (e) => {
    e.preventDefault();
    if (validateLoading) return;
    setValidateLoading(true);
    setValidateError('');

    const resolvedName = (visitorRecord?.name || visitorName).trim();

    try {
      const res = await fetch(`${API_BASE}/visitors/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: resolvedName,
          visitor_id: visitorRecord?.id ?? null,
          gender,
          phone: phone.trim(),
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.user) {
        setValidateError(data.error || 'Validation failed. Please check your inputs.');
        return;
      }

      persistReturningUser(data.user, data.token);
      setActiveUser(data.user);
      setPassword('');
      setStage('igniting');
    } catch {
      setValidateError('Network error during validation. Please try again.');
    } finally {
      setValidateLoading(false);
    }
  };

  const handleReturningLogin = async (e) => {
    e.preventDefault();
    if (loginLoading || !savedUser) return;
    setLoginLoading(true);
    setLoginError('');

    try {
      const res = await fetch(`${API_BASE}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: savedUser.id,
          phone: savedUser.phone,
          name: savedUser.name,
          password: loginPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.user) {
        setLoginError(data.error || 'Invalid credentials');
        return;
      }

      persistReturningUser(data.user, data.token);
      setActiveUser(data.user);
      setLoginPassword('');
      setStage('igniting');
    } catch {
      setLoginError('Unable to sign in right now. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSwitchAccount = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(USER_TOKEN_KEY);
    } catch {
      // Ignore storage errors
    }
    setSavedUser(null);
    setActiveUser(null);
    setVisitorName('');
    setVisitorRecord(null);
    setLoginPassword('');
    setCheckinError('');
    setLoginError('');
    setStage('checkin');
  };

  const handleSignOutToEntry = () => {
    sessionStorage.removeItem(USER_TOKEN_KEY);
    setActiveUser(null);
    setLoginPassword('');
    setStage(savedUser ? 'returning_login' : 'checkin');
  };

  const handleIgnitionComplete = useCallback(() => {
    setStage('main');
  }, []);

  return (
    <div className="app-shell">
      <KaleidoscopeCanvas dimmed={!showIntro} />

      {stage !== 'main' && (
        <button
          type="button"
          className="corner-admin-btn"
          onClick={() => setAdminOpen((prev) => !prev)}
        >
          {adminOpen ? 'Close Admin' : 'Admin'}
        </button>
      )}

      <span className="version-badge mono">v1.0.0</span>

      {showIntro && !adminOpen && (
        <div className="intro-banner">
          <h1 className="intro-title">WELCOME</h1>
          <p className="intro-sub">Enjoy your visit</p>
        </div>
      )}

      {adminOpen ? (
        <AdminDashboard apiBase={API_BASE} onClose={() => setAdminOpen(false)} />
      ) : stage === 'igniting' ? (
        <StarIgnition
          visitorName={activeUser?.name || savedUser?.name || 'Explorer'}
          onComplete={handleIgnitionComplete}
        />
      ) : stage === 'main' ? (
        <Suspense
          fallback={
            <div className="auth-stage">
              <div className="auth-card">
                <p className="auth-copy" style={{ margin: 0 }}>
                  Loading...
                </p>
              </div>
            </div>
          }
        >
          <Mainpage
            apiBase={API_BASE}
            user={activeUser || savedUser}
            onSignOut={handleSignOutToEntry}
            onOpenAdmin={() => {
              setStage(savedUser ? 'returning_login' : 'checkin');
              setAdminOpen(true);
            }}
          />
        </Suspense>
      ) : !showIntro ? (
        <div className="auth-stage">
          {stage === 'checkin' && (
            <div className="auth-card">
              <div className="brand-lockup">
                <span className="brand-script">Leo&apos;s</span>
                <span className="brand-serif">Lab</span>
              </div>
              <h2 className="auth-heading">Visitor Check-In</h2>
              <p className="auth-copy">
                Please input your name.
              </p>

              <form onSubmit={handleCheckinSubmit}>
                <div className="field-group">
                  <label className="field-label" htmlFor="visitor-name">
                    Your Name
                  </label>
                  <input
                    id="visitor-name"
                    type="text"
                    className="input-control"
                    autoComplete="name"
                    maxLength={60}
                    placeholder="e.g. Samuel"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    required
                  />
                </div>

                {checkinError && <div className="alert-error">{checkinError}</div>}

                <div className="btn-row">
                  <button type="submit" className="btn-primary" disabled={checkinLoading}>
                    {checkinLoading ? 'Checking in...' : 'Continue'}
                  </button>
                </div>
              </form>
            </div>
          )}

        {stage === 'name_anim' && (
  <div className="name-reveal-stage" role="status" aria-live="polite">
    <div className="name-reveal-kicker">Welcome to the Lab</div>
    <h2 className="name-reveal-value">{visitorRecord?.name || 'Explorer'}</h2>
  </div>
)}

          {stage === 'validate' && (
            <div className="auth-card">
              <div className="brand-lockup">
                <span className="brand-script">Leo&apos;s</span>
                <span className="brand-serif">Lab</span>
              </div>
              <h2 className="auth-heading">
                Hello {visitorRecord?.name || visitorName.trim()}
              </h2>
              <p className="auth-copy">
                Validate your check-in with your gender, phone number, and a password so we recognize you next time.
              </p>

              <form onSubmit={handleValidateSubmit}>
                <div className="field-group">
                  <label className="field-label" htmlFor="validate-gender">
                    Gender
                  </label>
                  <select
                    id="validate-gender"
                    className="input-control"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="validate-phone">
                    Phone Number
                  </label>
                  <input
                    id="validate-phone"
                    type="tel"
                    className="input-control"
                    autoComplete="tel"
                    placeholder="+2348012345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="validate-password">
                    Create Password (min 6 chars)
                  </label>
                  <input
                    id="validate-password"
                    type="password"
                    className="input-control"
                    autoComplete="new-password"
                    minLength={6}
                    maxLength={128}
                    placeholder="Choose a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                {validateError && <div className="alert-error">{validateError}</div>}

                <div className="btn-row">
                  <button type="submit" className="btn-primary" disabled={validateLoading}>
                    {validateLoading ? 'Validating...' : 'Validate'}
                  </button>
                </div>
              </form>

              <div className="helper-link-row">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setValidateError('');
                    setStage('checkin');
                  }}
                >
                  Edit Name
                </button>
                {savedUser && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setStage('returning_login')}
                  >
                    Returning? Log In
                  </button>
                )}
              </div>
            </div>
          )}

          {stage === 'returning_login' && savedUser && (
            <div className="auth-card">
              <div className="brand-lockup">
                <span className="brand-script">Leo&apos;s</span>
                <span className="brand-serif">Lab</span>
              </div>
              <h2 className="auth-heading">Welcome Back {savedUser.name}</h2>
              <p className="auth-copy">
                Enter your password to log back in.
              </p>

              <form onSubmit={handleReturningLogin}>
                <div className="field-group">
                  <label className="field-label" htmlFor="returning-password">
                    Password
                  </label>
                  <input
                    id="returning-password"
                    type="password"
                    className="input-control"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>

                {loginError && <div className="alert-error">{loginError}</div>}

                <div className="btn-row">
                  <button type="submit" className="btn-primary" disabled={loginLoading}>
                    {loginLoading ? 'Verifying...' : 'Enter'}
                  </button>
                </div>
              </form>

              <div className="helper-link-row">
                <button type="button" className="btn-ghost" onClick={handleSwitchAccount}>
                  Not {savedUser.name}? New Check-In
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
