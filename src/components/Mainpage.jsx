import React, { Suspense, useMemo, useState } from 'react';
import ObservatoryTab, { getLunarTelemetry } from './ObservatoryTab';
import '../mainpage.css';

const LearnTab = React.lazy(() => import('./LearnTab'));
const WatchTab = React.lazy(() => import('./WatchTab'));
const ArticlesTab = React.lazy(() => import('./ArticlesTab'));

const NAV_TABS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'learn', label: 'Learn' },
  { id: 'watch', label: 'Watch' },
  { id: 'articles', label: 'Articles' },
];

const MODULE_CARDS = [
  {
    id: 'explore',
    tag: 'Interactive Canvas',
    title: 'Explore Observatory',
    copy: 'Manipulate orbital gravity nodes, harmonic signal waves, vortex fields, and inspect live lunar & meteor shower telemetry.',
    cta: 'Launch Observatory',
  },
  {
    id: 'learn',
    tag: 'Curated Knowledge',
    title: 'Learn: Facts & Dates',
    copy: 'Browse verified mind-blowing science facts, milestone dates, and pivotal historical events with instant category filters.',
    cta: 'Open Fact Archive',
  },
  {
    id: 'watch',
    tag: 'Motion + Code',
    title: 'Watch & Download Code',
    copy: 'Preview real-time generative physics and geometry animations, then download standalone HTML/JS source files.',
    cta: 'Watch Animations',
  },
  {
    id: 'articles',
    tag: '10 Deep-Dives',
    title: 'World History Articles',
    copy: 'Read detailed essays from Hannibal crossing the Alps and Babylon to the World Wars, with Wikipedia & Britannica links.',
    cta: 'Read Articles',
  },
];

const LEGAL_PAGES = {
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'Leo\'s Lab collects only the details you submit during check-in and validation (name, gender, phone number, and a securely hashed password) to personalize your session and prevent duplicate accounts.',
      'Passwords are never stored in plain text or returned by our API. A minimal non-secret identifier is saved in your browser\'s localStorage so returning visits greet you by name.',
      'Third-party advertising partners (such as Google AdSense, when enabled) may use cookies or device identifiers in accordance with their privacy policies to serve relevant ads.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    paragraphs: [
      'Leo\'s Lab is provided as an educational, historical, and interactive software showcase.',
      'You agree not to misuse API endpoints, attempt unauthorized administrative access, or submit automated spam traffic.',
      'Downloadable animation snippets in the Watch section are free to inspect, learn from, and adapt in your own projects.',
    ],
  },
  about: {
    title: 'About Leo\'s Lab',
    paragraphs: [
      'Leo\'s Lab is a full-stack interactive digital laboratory blending orbital simulations, astronomy telemetry, generative canvas animations, and accessible world-history essays.',
      'Built with React, Vite, Python Flask, and MongoDB Atlas.',
    ],
  },
  contact: {
    title: 'Contact',
    paragraphs: [
      'Have feedback, a historical topic suggestion, or an animation idea for Leo\'s Lab? Reach out directly through the project repository or ask the lab host to share your note.',
    ],
  },
};

export default function Mainpage({ apiBase, user, onSignOut, onOpenAdmin }) {
  const [activeTab, setActiveTab] = useState('home');
  const [legalModal, setLegalModal] = useState(null);

  const displayName = user?.name || 'Explorer';
  const lunar = useMemo(() => getLunarTelemetry(new Date()), []);

  return (
    <div className="main-workspace">
      <header className="lab-header">
        <div className="lab-header-top">
          <div
            className="brand-lockup"
            style={{ cursor: 'pointer' }}
            onClick={() => setActiveTab('home')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setActiveTab('home');
            }}
          >
            <span className="brand-script">Leo&apos;s</span>
            <span className="brand-serif">Lab</span>
          </div>

          <div className="header-actions">
            <span className="user-chip">
              <span className="dot-live" />
              {displayName}
            </span>
            <button
              type="button"
              className="btn-ghost"
              style={{ border: '1px solid var(--border-subtle)', borderRadius: 999, padding: '6px 12px', fontSize: 13 }}
              onClick={onOpenAdmin}
            >
              Admin
            </button>
            <button
              type="button"
              className="btn-ghost"
              style={{ border: '1px solid var(--border-subtle)', borderRadius: 999, padding: '6px 12px', fontSize: 13 }}
              onClick={onSignOut}
            >
              Lock / Switch
            </button>
          </div>
        </div>

        <nav className="feature-nav" aria-label="Main sections">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`nav-pill ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {activeTab === 'home' && (
          <>
            <section className="hero-banner">
              <span className="hero-eyebrow">Command Hub &bull; Session Active</span>
              <h1 className="hero-title">Welcome to Leo&apos;s Lab, {displayName}</h1>
              <p className="hero-desc">
                Your star is lit. Explore interactive orbital physics and live sky telemetry, uncover verified facts and pivotal dates, inspect downloadable canvas animations, or dive into ten major chapters of world history.
              </p>
              <div className="hero-cta-row">
                <button type="button" className="btn-primary" style={{ flex: '0 0 auto' }} onClick={() => setActiveTab('explore')}>
                  Launch Observatory
                </button>
                <button type="button" className="btn-secondary" onClick={() => setActiveTab('articles')}>
                  Read Historical Archives
                </button>
              </div>
            </section>

            <section className="module-grid" aria-label="Lab modules">
              {MODULE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className="module-card"
                  onClick={() => setActiveTab(card.id)}
                >
                  <div>
                    <span className="module-tag">{card.tag}</span>
                    <h2 className="module-title">{card.title}</h2>
                    <p className="module-copy">{card.copy}</p>
                  </div>
                  <span className="module-link">{card.cta} &rarr;</span>
                </button>
              ))}
            </section>

            <section className="featured-strip" aria-label="Featured today">
              <div className="featured-item">
                <span className="featured-kicker">Sky Snapshot</span>
                <div className="featured-heading">
                  {lunar.phaseName} ({lunar.illumination}%)
                </div>
                <p className="featured-text">
                  Track lunar illumination, planetary visibility, and the December Geminids peak inside Explore.
                </p>
              </div>

              <div className="featured-item">
                <span className="featured-kicker">Notable Milestone</span>
                <div className="featured-heading">218 BCE: Crossing the Alps</div>
                <p className="featured-text">
                  Hannibal Barca marched infantry, cavalry, and war elephants across the wintry Alps into Roman Italy.
                </p>
              </div>

              <div className="featured-item">
                <span className="featured-kicker">Code Lab Highlight</span>
                <div className="featured-heading">Standalone Canvas Demos</div>
                <p className="featured-text">
                  Watch orbital harmonics and particle fields live, then download clean single-file HTML/JS code.
                </p>
              </div>
            </section>
          </>
        )}

        {activeTab === 'explore' && <ObservatoryTab apiBase={apiBase} />}

        {activeTab === 'learn' && (
          <Suspense fallback={<div className="panel-card">Loading Learn archive...</div>}>
            <LearnTab />
          </Suspense>
        )}

        {activeTab === 'watch' && (
          <Suspense fallback={<div className="panel-card">Loading Watch studio...</div>}>
            <WatchTab />
          </Suspense>
        )}

        {activeTab === 'articles' && (
          <Suspense fallback={<div className="panel-card">Loading Historical Articles...</div>}>
            <ArticlesTab />
          </Suspense>
        )}

        {/* Fixed-height AdSense-compatible container placed away from interactive canvases */}
        <aside className="ad-slot-container" aria-label="Sponsored placement">
          <span className="ad-slot-label">Advertisement Slot &bull; Reserved Layout Space</span>
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%', minHeight: 64 }}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </aside>
      </main>

      <footer className="lab-footer">
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          &copy; {new Date().getFullYear()} <strong>Leo&apos;s Lab</strong> &bull; Built for curiosity &amp; exploration
        </div>

        <div className="footer-links">
          <button type="button" className="footer-link-btn" onClick={() => setLegalModal('privacy')}>
            Privacy Policy
          </button>
          <button type="button" className="footer-link-btn" onClick={() => setLegalModal('terms')}>
            Terms
          </button>
          <button type="button" className="footer-link-btn" onClick={() => setLegalModal('about')}>
            About
          </button>
          <button type="button" className="footer-link-btn" onClick={() => setLegalModal('contact')}>
            Contact
          </button>
        </div>
      </footer>

      {legalModal && LEGAL_PAGES[legalModal] && (
        <div
          className="modal-backdrop"
          onClick={() => setLegalModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="legal-modal-title">{LEGAL_PAGES[legalModal].title}</h3>
            {LEGAL_PAGES[legalModal].paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            <button type="button" className="btn-primary" style={{ width: 'auto', marginTop: 6 }} onClick={() => setLegalModal(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
