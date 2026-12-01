import React, { useMemo, useState } from 'react';
import { ARTICLES } from '../data/articlesData';

const ERAS = ['All', 'Ancient World', 'Medieval History', 'Early Modern History', 'Modern Global History'];

export default function ArticlesTab() {
  const [selectedEra, setSelectedEra] = useState('All');
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState(null);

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

  return (
    <section className="panel-card">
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
            Read concise essays and jump straight to Wikipedia or Britannica references.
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
                onClick={() => setActiveArticle(art)}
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
                  Wikipedia &nearr;
                </a>
                <a
                  href={art.britannicaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#c4b5fd', textDecoration: 'none', fontWeight: 600 }}
                >
                  Britannica &nearr;
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activeArticle && (
        <div
          className="modal-backdrop"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-reader-title"
        >
          <div className="modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <span className="module-tag">{activeArticle.era}</span>
            <h3 id="article-reader-title" style={{ marginTop: 10 }}>
              {activeArticle.title}
            </h3>
            <div className="mono" style={{ fontSize: 12.5, color: 'var(--accent-gold)', marginBottom: 14 }}>
              {activeArticle.period} &bull; {activeArticle.readTime}
            </div>

            {activeArticle.sections.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', margin: '14px 0 18px', fontSize: 13.5 }}>
              <a
                href={activeArticle.wikipediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}
              >
                Read on Wikipedia &nearr;
              </a>
              <a
                href={activeArticle.britannicaUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#c4b5fd', fontWeight: 600 }}
              >
                Read on Britannica &nearr;
              </a>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: 'auto' }}
              onClick={() => setActiveArticle(null)}
            >
              Close Reader
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
