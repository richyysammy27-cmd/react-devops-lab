import React, { useEffect, useMemo, useRef, useState } from 'react';

// Synodic lunar phase calculation from known new moon reference (2000-01-06 18:14 UTC)
export function getLunarTelemetry(date = new Date()) {
  const synodicMonth = 29.530588853;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const cyclePos = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseFraction = cyclePos / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(phaseFraction * 2 * Math.PI)) / 2) * 100);

  let phaseName = 'New Moon';
  if (cyclePos < 1.85) phaseName = 'New Moon';
  else if (cyclePos < 5.53) phaseName = 'Waxing Crescent';
  else if (cyclePos < 9.22) phaseName = 'First Quarter';
  else if (cyclePos < 12.91) phaseName = 'Waxing Gibbous';
  else if (cyclePos < 16.61) phaseName = 'Full Moon';
  else if (cyclePos < 20.3) phaseName = 'Waning Gibbous';
  else if (cyclePos < 23.99) phaseName = 'Last Quarter';
  else if (cyclePos < 27.68) phaseName = 'Waning Crescent';

  return {
    phaseName,
    illumination,
    lunarAgeDays: cyclePos.toFixed(1),
  };
}

const SKY_HIGHLIGHTS = [
  {
    title: 'Geminids Meteor Shower (Annual December Peak)',
    detail:
      'Active roughly December 4–20 with peak rates around December 13–14. Originating from asteroid 3200 Phaethon, Geminid meteors are bright, medium-speed streaks radiating from Gemini.',
  },
  {
    title: 'Evening & Morning Planetary Lineup',
    detail:
      'Venus and Jupiter dominate bright twilight windows as the two brightest planetary beacons, while Saturn displays steady golden light and Mars shows a distinct rusty hue near opposition windows.',
  },
  {
    title: 'Moon–Planet Conjunctions',
    detail:
      'Because the Moon orbits close to the ecliptic plane, it passes near bright planets and star clusters (such as the Pleiades and Hyades) roughly every 27.3 days.',
  },
  {
    title: 'Major Annual Meteor Showers Calendar',
    detail:
      'Quadrantids (Jan 3–4), Lyrids (Apr 22–23), Eta Aquariids (May 5–6), Perseids (Aug 12–13), Orionids (Oct 21–22), Leonids (Nov 17–18), and Geminids (Dec 13–14).',
  },
];

export default function ObservatoryTab({ apiBase }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ active: false, x: 0, y: 0 });
  const pulseRef = useRef(0);

  const [mode, setMode] = useState('orbital'); // 'orbital' | 'signal' | 'vortex'
  const [speed, setSpeed] = useState(1);
  const [pingStatus, setPingStatus] = useState('Idle');
  const [pinging, setPinging] = useState(false);

  const lunar = useMemo(() => getLunarTelemetry(new Date()), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 42 }, (_, i) => ({
      orbit: 34 + (i % 7) * 22,
      angle: (i / 42) * Math.PI * 2,
      rate: (0.28 + (i % 5) * 0.11) * (i % 2 === 0 ? 1 : -1),
      size: 2 + (i % 3),
      hue: 190 + (i % 6) * 22,
    }));

    let last = performance.now();
    let simTime = 0;

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      simTime += dt * speed;

      ctx.fillStyle = 'rgba(5, 10, 24, 0.26)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Central core
      const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
      coreGrad.addColorStop(0, '#fef08a');
      coreGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.65)');
      coreGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();

      // API Ping pulse wave
      if (pulseRef.current > 0) {
        const progress = 1 - pulseRef.current;
        const waveR = 16 + progress * Math.max(width, height) * 0.65;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${pulseRef.current * 0.85})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        pulseRef.current = Math.max(0, pulseRef.current - dt * 0.95);
      }

      if (mode === 'signal') {
        // Multi-harmonic signal oscilloscope
        for (let band = 0; band < 3; band++) {
          ctx.beginPath();
          for (let x = 0; x <= width; x += 6) {
            const norm = x / Math.max(width, 1);
            const env = Math.sin(norm * Math.PI);
            const y =
              cy +
              Math.sin(norm * (8 + band * 4) + simTime * (2.6 + band * 0.7)) *
                (38 + band * 16) *
                env;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            band === 0
              ? 'rgba(56, 189, 248, 0.85)'
              : band === 1
              ? 'rgba(129, 140, 248, 0.65)'
              : 'rgba(251, 191, 36, 0.5)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        // Orbital or Vortex nodes with pointer gravity pull
        for (const n of nodes) {
          n.angle += n.rate * dt * speed;
          const rMod =
            mode === 'vortex'
              ? n.orbit * (0.65 + 0.35 * Math.sin(simTime * 1.4 + n.angle))
              : n.orbit;

          let px = cx + Math.cos(n.angle) * rMod;
          let py = cy + Math.sin(n.angle) * rMod * (mode === 'orbital' ? 0.76 : 0.95);

          if (pointerRef.current.active) {
            const dx = pointerRef.current.x - px;
            const dy = pointerRef.current.y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 1) {
              const pull = ((150 - dist) / 150) * 26;
              px += (dx / dist) * pull;
              py += (dy / dist) * pull;
            }
          }

          ctx.beginPath();
          ctx.arc(px, py, n.size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${n.hue}, 88%, 66%, 0.9)`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, speed]);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      active: true,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const triggerApiPulse = async () => {
    if (pinging) return;
    setPinging(true);
    setPingStatus('Pinging /health...');
    pulseRef.current = 1;
    const t0 = performance.now();
    try {
      const res = await fetch(`${apiBase}/health`);
      const ms = Math.round(performance.now() - t0);
      setPingStatus(res.ok ? `Online (${ms} ms)` : `Degraded (${res.status})`);
      pulseRef.current = 1;
    } catch {
      setPingStatus('Unreachable');
    } finally {
      setPinging(false);
    }
  };

  return (
    <div className="obs-layout">
      <section className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Orbital &amp; Signal Observatory</h2>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
              Touch or move your pointer across the field to bend trajectories.
            </p>
          </div>
          <span className="mono" style={{ fontSize: 12, color: 'var(--accent-cyan)' }}>
            {pingStatus}
          </span>
        </div>

        <div
          className="obs-canvas-box"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
        >
          <canvas ref={canvasRef} className="obs-canvas" />
        </div>

        <div className="obs-controls">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['orbital', 'signal', 'vortex'].map((m) => (
              <button
                key={m}
                type="button"
                className={`pill-tab ${mode === m ? 'active' : ''}`}
                onClick={() => setMode(m)}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
            Speed
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
            />
          </label>

          <button type="button" className="btn-secondary" onClick={triggerApiPulse} disabled={pinging}>
            {pinging ? 'Pinging...' : 'Pulse API'}
          </button>
        </div>
      </section>

      <aside className="panel-card">
        <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>Live Sky &amp; Lunar Telemetry</h3>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
          Computed for today&apos;s UTC date alongside seasonal night-sky events.
        </p>

        <div className="sky-list">
          <div className="sky-row">
            <div className="sky-row-title">
              Current Moon Phase: {lunar.phaseName} ({lunar.illumination}% illuminated)
            </div>
            <div className="sky-row-desc">
              Lunar cycle age: {lunar.lunarAgeDays} days into the 29.53-day synodic month. Lower illumination windows offer darker skies for meteor watching.
            </div>
          </div>

          {SKY_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="sky-row">
              <div className="sky-row-title">{item.title}</div>
              <div className="sky-row-desc">{item.detail}</div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
