import React, { useEffect, useState } from 'react';
import LearnTab from './LearnTab';
import WatchTab from './WatchTab';
import ArticlesTab from './ArticlesTab';

const TABS = ['Home', 'Explore', 'Learn', 'Watch', 'Articles'];

export default function Mainpage({ activeUser }) {
  const [activeTab, setActiveTab] = useState('Home');
  const [routeKey, setRouteKey] = useState(0);

  const handleSelectTab = (tab) => {
    if (tab === activeTab) {
      setRouteKey((k) => k + 1);
      return;
    }
    setActiveTab(tab);
    setRouteKey((k) => k + 1);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const displayName = activeUser?.name || 'Samuel';

  return (
    <div className="lab-main-shell">
      <header className="lab-top-header">
        <div className="lab-brand-row">
          <h1 className="lab-brand-title">Leo&apos;s Lab</h1>
          <span className="session-corner-pill" title="Active Session">
            <span className="session-dot" aria-hidden="true" />
            {displayName}
          </span>
        </div>

        <nav className="lab-nav-strip" aria-label="Primary Sections">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`pill-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => handleSelectTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </header>

      <main key={routeKey} className="route-interface-stage">
        {activeTab === 'Home' && (
          <section className="panel-card">
            <div className="mono" style={{ fontSize: 12, color: 'var(--accent-cyan)', letterSpacing: '0.12em' }}>
              COMMAND HUB • SESSION ACTIVE
            </div>
            <h2 style={{ margin: '8px 0 10px', fontSize: '1.55rem' }}>
              Welcome to Leo&apos;s Lab, {displayName}
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Explore interactive orbital physics and night-sky constellation telemetry, read expanded historical essays,
              test downloadable HTML/JS animations, and track daily updates.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
              <button type="button" className="btn-primary" style={{ width: 'auto' }} onClick={() => handleSelectTab('Explore')}>
                Launch Observatory
              </button>
              <button type="button" className="btn-secondary" style={{ width: 'auto' }} onClick={() => handleSelectTab('Articles')}>
                Read Historical Archives
              </button>
            </div>
          </section>
        )}

        {activeTab === 'Explore' && (
          <section className="panel-card">
            <h2 style={{ margin: '0 0 8px', fontSize: '1.3rem' }}>Lunar Telemetry &amp; Night Sky Constellations</h2>
            <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)', fontSize: 14 }}>
              Constellations currently visible in the night sky with key brightest stars and asterisms highlighted.
            </p>

            <div className="module-grid">
              <article className="module-card" style={{ cursor: 'default' }}>
                <span className="module-tag">Winter / Equatorial Sky</span>
                <h3 className="module-title" style={{ marginTop: 10 }}>Orion</h3>
                <p className="module-copy">
                  <strong>Brightest Stars:</strong> Rigel (blue-white supergiant) &amp; Betelgeuse (red supergiant).<br />
                  <strong>Asterism:</strong> Orion&apos;s Belt (Alnitak, Alnilam, Mintaka) + Orion&apos;s Sword.
                </p>
              </article>

              <article className="module-card" style={{ cursor: 'default' }}>
                <span className="module-tag">Brightest Night Star</span>
                <h3 className="module-title" style={{ marginTop: 10 }}>Canis Major</h3>
                <p className="module-copy">
                  <strong>Brightest Star:</strong> Sirius (the Dog Star, brightest star in Earth&apos;s night sky).<br />
                  <strong>Asterism:</strong> Forms the core of the Winter Hexagon alongside Rigel, Aldebaran, Capella, Pollux, and Procyon.
                </p>
              </article>

              <article className="module-card" style={{ cursor: 'default' }}>
                <span className="module-tag">Northern Circumpolar</span>
                <h3 className="module-title" style={{ marginTop: 10 }}>Ursa Major</h3>
                <p className="module-copy">
                  <strong>Brightest Stars:</strong> Alioth, Dubhe, and Alkaid.<br />
                  <strong>Asterism:</strong> The Big Dipper (Plough)—whose pointer stars Dubhe and Merak align toward Polaris.
                </p>
              </article>

              <article className="module-card" style={{ cursor: 'default' }}>
                <span className="module-tag">Autumn / Early Winter</span>
                <h3 className="module-title" style={{ marginTop: 10 }}>Pegasus &amp; Taurus</h3>
                <p className="module-copy">
                  <strong>Brightest Stars:</strong> Aldebaran (Taurus) &amp; Markab/Scheat (Pegasus).<br />
                  <strong>Asterisms:</strong> Great Square of Pegasus &amp; the Hyades/Pleiades clusters in Taurus.
                </p>
              </article>
            </div>
          </section>
        )}

        {activeTab === 'Learn' && <LearnTab />}
        {activeTab === 'Watch' && <WatchTab />}
        {activeTab === 'Articles' && <ArticlesTab />}
      </main>
    </div>
  );
}

