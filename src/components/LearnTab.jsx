import React, { useMemo, useState } from 'react';

const LEARN_ITEMS = [
  {
    id: 'fact-1',
    category: 'Mind-Blowing Facts',
    badge: 'Physics & Gravity',
    title: 'Time Dilation Near Massive Objects',
    meta: 'General Relativity',
    summary:
      'Clocks placed closer to a strong gravitational field tick measurably slower than clocks farther away. Even at different altitudes on Earth, atomic clocks detect a tiny relativistic shift.',
  },
  {
    id: 'fact-2',
    category: 'Mind-Blowing Facts',
    badge: 'Fluid Dynamics',
    title: 'How Spin Bends a Moving Sphere',
    meta: 'Magnus Effect',
    summary:
      'When a spinning ball moves through air, boundary-layer friction drags air faster on one side and slows it on the other, creating a pressure difference that deflects the flight path laterally or downward.',
  },
  {
    id: 'fact-3',
    category: 'Mind-Blowing Facts',
    badge: 'Astronomy',
    title: 'Sunlight Takes About Eight Minutes to Reach Earth',
    meta: '~149.6 Million km (1 AU)',
    summary:
      'Photons emerging from the photosphere travel across roughly 150 million kilometers of space in about 8 minutes and 20 seconds—meaning observing the Sun shows how it looked over eight minutes ago.',
  },
  {
    id: 'fact-4',
    category: 'Mind-Blowing Facts',
    badge: 'Genetics & Cells',
    title: 'DNA Packaging Inside a Microscopic Nucleus',
    meta: 'Chromatin & Histones',
    summary:
      'A single human somatic cell holds roughly two meters of DNA if stretched end-to-end, yet coils around histone proteins into chromatin fibers that fit neatly inside a nucleus only a few micrometers wide.',
  },
  {
    id: 'date-1',
    category: 'Notable Dates',
    badge: '218 BCE',
    title: 'Hannibal Crosses the Alps with His Army',
    meta: 'Second Punic War',
    summary:
      'Carthaginian general Hannibal Barca led infantry, cavalry, and war elephants across steep, icy Alpine passes into northern Italy to surprise Roman forces.',
  },
  {
    id: 'date-2',
    category: 'Notable Dates',
    badge: '44 BCE',
    title: 'Assassination of Julius Caesar in Rome',
    meta: 'Ides of March',
    summary:
      'Following his appointment as dictator perpetuo, Julius Caesar was assassinated on March 15, 44 BCE by a faction of Roman senators, triggering civil wars that ended the Roman Republic.',
  },
  {
    id: 'date-3',
    category: 'Notable Dates',
    badge: '1969',
    title: 'Apollo 11 Moon Landing',
    meta: 'July 20, 1969',
    summary:
      'NASA\'s Apollo 11 mission landed the Lunar Module Eagle on the Moon\'s Sea of Tranquility, with Neil Armstrong and Buzz Aldrin walking on the lunar surface while Michael Collins orbited overhead.',
  },
  {
    id: 'date-4',
    category: 'Notable Dates',
    badge: '1989',
    title: 'Tim Berners-Lee Proposes the World Wide Web',
    meta: 'Information Systems',
    summary:
      'Working at CERN, Tim Berners-Lee drafted the proposal for a distributed hypertext information system combining URIs, HTTP, and HTML that laid the foundation for the modern web.',
  },
  {
    id: 'event-1',
    category: 'Notable Events',
    badge: 'Ancient Statecraft',
    title: 'Code of Hammurabi in Ancient Babylon',
    meta: 'Mesopotamia',
    summary:
      'King Hammurabi of Babylon inscribed a comprehensive set of legal provisions and penalties on stone steles, establishing written public law across Mesopotamian city-states.',
  },
  {
    id: 'event-2',
    category: 'Notable Events',
    badge: 'Constitutional History',
    title: 'The English Civil War and Commonwealth',
    meta: '1642–1651',
    summary:
      'Clashes between Royalists and Parliamentarians over royal authority, taxation, and religion reshaped English governance, culminating in the trial of King Charles I and an eleven-year republic.',
  },
  {
    id: 'event-3',
    category: 'Notable Events',
    badge: 'Global Conflict',
    title: 'Industrialized Warfare in World Wars I and II',
    meta: '1914–1918 & 1939–1945',
    summary:
      'Twentieth-century world wars mobilized entire industrial economies, introduced rapid technological shifts in aviation, armor, signals, and computing, and redrew global geopolitical institutions.',
  },
  {
    id: 'event-4',
    category: 'Notable Events',
    badge: 'Cultural & Scientific Shift',
    title: 'Moveable Type Printing Spreads Across Europe',
    meta: 'Mid-15th Century',
    summary:
      'Johannes Gutenberg\'s mechanical moveable-type press dramatically lowered the cost of reproducing books, accelerating literacy, scientific exchange, and debate across Europe.',
  },
];

const CATEGORIES = ['All', 'Mind-Blowing Facts', 'Notable Dates', 'Notable Events'];

export default function LearnTab() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARN_ITEMS.filter((item) => {
      const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
      if (!categoryMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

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
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Learn: Facts, Dates &amp; Events</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Filter by category or search keywords across science, history, and pivotal milestones.
          </p>
        </div>

        <input
          type="search"
          className="input-control"
          style={{ maxWidth: 280, padding: '9px 12px', fontSize: 14 }}
          placeholder="Search facts, dates, events..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search learning items"
        />
      </div>

      <div className="tab-strip" style={{ marginTop: 0 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`pill-tab ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="module-grid" style={{ marginTop: 14 }}>
        {filteredItems.length === 0 ? (
          <div className="sky-row" style={{ gridColumn: '1 / -1' }}>
            <div className="sky-row-title">No matching entries</div>
            <div className="sky-row-desc">Try clearing your search filter or switching back to All.</div>
          </div>
        ) : (
          filteredItems.map((item) => (
            <article key={item.id} className="module-card" style={{ cursor: 'default' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="module-tag">{item.category}</span>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--accent-gold)' }}>
                    {item.badge}
                  </span>
                </div>
                <h3 className="module-title" style={{ marginTop: 10 }}>
                  {item.title}
                </h3>
                <p className="module-copy">{item.summary}</p>
              </div>
              <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {item.meta}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
