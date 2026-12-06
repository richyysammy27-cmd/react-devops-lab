import React, { useMemo, useRef, useState } from 'react';
import { ARTICLES } from '../data/articlesData';

const ERAS = ['All', 'Ancient World', 'Medieval History', 'Early Modern History', 'Modern Global History'];

export default function ArticlesTab() {
  const [selectedEra, setSelectedEra] = useState('All');
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState(null);
  const topRef = useRef(null);

  const visibleArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARTICLES.filter((art) => {
      const eraOk = selectedEra === 'All' || art.era === selectedEra;
      if (!eraOk) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.period.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.sections.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [selectedEra, search]);

  const openArticleAtTop = (art) => {
    setActiveArticle(art);
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  return (
    <section className="panel-card" ref={topRef}>
      {activeArticle && (
        <article
          className="panel-card"
          style={{
            marginBottom: 18,
            background: 'linear-gradient(145deg, rgba(15, 25, 52, 0.96), rgba(24, 20, 56, 0.94))',
            borderColor: 'var(--accent-cyan)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="module-tag">{activeArticle.era}</span>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => setActiveArticle(null)}
            >
              Close Article
            </button>
          </div>

          <h2 style={{ margin: '12px 0 4px', fontSize: '1.4rem' }}>{activeArticle.title}</h2>
          <div className="mono" style={{ fontSize: 12.5, color: 'var(--accent-gold)', marginBottom: 14 }}>
            {activeArticle.period} • {activeArticle.readTime}
          </div>

          {activeArticle.sections.map((para, idx) => (
            <p key={idx} style={{ margin: '0 0 12px', color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: 14.5 }}>
              {para}
            </p>
          ))}

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12, fontSize: 13.5 }}>
            <a
              href={activeArticle.wikipediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent-cyan)', fontWeight: 600, textDecoration: 'none' }}
            >
              Wikipedia ↗
            </a>
            <a
              href={activeArticle.britannicaUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#c4b5fd', fontWeight: 600, textDecoration: 'none' }}
            >
              Britannica ↗
            </a>
          </div>
        </article>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
            World History Articles ({ARTICLES.length})
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Select any article to open it right at the top, or jump to Wikipedia and Britannica.
          </p>
        </div>

        <input
          type="search"
          className="input-control"
          style={{ maxWidth: 280, padding: '9px 12px', fontSize: 14 }}
          placeholder="Search topics or eras..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search history articles"
        />
      </div>

      <div className="tab-strip" style={{ marginTop: 0 }}>
        {ERAS.map((era) => (
          <button
            key={era}
            type="button"
            className={`pill-tab ${selectedEra === era ? 'active' : ''}`}
            onClick={() => setSelectedEra(era)}
          >
            {era}
          </button>
        ))}
      </div>

      <div className="module-grid" style={{ marginTop: 14 }}>
        {visibleArticles.map((art) => (
          <article key={art.id} className="module-card" style={{ cursor: 'default' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="module-tag">{art.era}</span>
                <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {art.readTime}
                </span>
              </div>
              <h3 className="module-title" style={{ marginTop: 10 }}>
                {art.title}
              </h3>
              <div className="mono" style={{ fontSize: 12, color: 'var(--accent-gold)', marginBottom: 8 }}>
                {art.period}
              </div>
              <p className="module-copy">{art.summary}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 6 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%', padding: '9px 12px', fontSize: 13.5 }}
                onClick={() => openArticleAtTop(art)}
              >
                Read Full Article
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 12.5 }}>
                <a
                  href={art.wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: 600 }}
                >
                  Wikipedia ↗
                </a>
                <a
                  href={art.britannicaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#c4b5fd', textDecoration: 'none', fontWeight: 600 }}
                >
                  Britannica ↗
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
