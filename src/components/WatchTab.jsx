import React, { useEffect, useRef, useState } from 'react';

const ANIMATIONS = [
  {
    id: 'orbits',
    title: 'Keplerian Multi-Body Orbits',
    summary: 'Nested orbital rings with glowing satellites and subtle trail persistence.',
    fileName: 'leos-lab-kepler-orbits.html',
  },
  {
    id: 'curve',
    title: 'Curved Trajectory & Spin Arc',
    summary: 'Simulates a spinning projectile curving across a pitch/flight lane with velocity markers.',
    fileName: 'leos-lab-curved-trajectory.html',
  },
  {
    id: 'wavefield',
    title: 'Harmonic Wave Lattice',
    summary: 'Interlocking sine/cosine phase nodes forming a breathing geometric lattice.',
    fileName: 'leos-lab-harmonic-lattice.html',
  },
];

function buildStandaloneHtml(animId) {
  const configs = {
    orbits: {
      title: "Leo's Lab — Keplerian Orbits",
      bodyJs: `
        const bodies = Array.from({ length: 18 }, (_, i) => ({
          r: 36 + i * 13,
          angle: i * 0.55,
          speed: (0.006 + (i % 4) * 0.0025) * (i % 2 === 0 ? 1 : -1),
          size: 2.5 + (i % 3),
          hue: 195 + (i * 11) % 140
        }));
        function frame() {
          ctx.fillStyle = 'rgba(6, 9, 19, 0.18)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          const cx = canvas.width / 2, cy = canvas.height / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, Math.PI * 2);
          ctx.fillStyle = '#fde047';
          ctx.fill();
          for (const b of bodies) {
            b.angle += b.speed;
            const x = cx + Math.cos(b.angle) * b.r;
            const y = cy + Math.sin(b.angle) * b.r * 0.72;
            ctx.beginPath();
            ctx.arc(x, y, b.size, 0, Math.PI * 2);
            ctx.fillStyle = 'hsl(' + b.hue + ', 85%, 65%)';
            ctx.fill();
          }
          requestAnimationFrame(frame);
        }
        frame();
      `,
    },
    curve: {
      title: "Leo's Lab — Curved Trajectory",
      bodyJs: `
        let t = 0;
        const trail = [];
        function frame() {
          ctx.fillStyle = 'rgba(6, 9, 19, 0.24)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          t = (t + 0.014) % 1;
          const x = canvas.width * (0.1 + t * 0.8);
          const bend = Math.sin(t * Math.PI) * -95;
          const y = canvas.height * 0.62 + bend + Math.pow(t, 1.4) * 35;
          trail.push({ x, y });
          if (trail.length > 36) trail.shift();
          for (let i = 0; i < trail.length; i++) {
            ctx.beginPath();
            ctx.arc(trail[i].x, trail[i].y, (i / trail.length) * 6 + 1, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, ' + (i / trail.length) + ')';
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#fbbf24';
          ctx.fill();
          requestAnimationFrame(frame);
        }
        frame();
      `,
    },
    wavefield: {
      title: "Leo's Lab — Harmonic Lattice",
      bodyJs: `
        let phase = 0;
        function frame() {
          ctx.fillStyle = '#060913';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          phase += 0.03;
          const cols = 16, rows = 9;
          const padX = 50, padY = 45;
          const gapX = (canvas.width - padX * 2) / (cols - 1);
          const gapY = (canvas.height - padY * 2) / (rows - 1);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const wave = Math.sin(c * 0.45 + phase) * Math.cos(r * 0.45 - phase);
              const px = padX + c * gapX;
              const py = padY + r * gapY + wave * 10;
              ctx.beginPath();
              ctx.arc(px, py, 3.2 + Math.abs(wave) * 2.5, 0, Math.PI * 2);
              ctx.fillStyle = wave > 0 ? '#38bdf8' : '#a78bfa';
              ctx.fill();
            }
          }
          requestAnimationFrame(frame);
        }
        frame();
      `,
    },
  };

  const chosen = configs[animId] || configs.orbits;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${chosen.title}</title>
  <style>
    html, body { margin: 0; height: 100%; background: #060913; overflow: hidden; }
    canvas { display: block; width: 100vw; height: 100vh; }
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <script>
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    ${chosen.bodyJs}
  </script>
</body>
</html>`;
}

export default function WatchTab() {
  const canvasRef = useRef(null);
  const [selectedId, setSelectedId] = useState('orbits');
  const [paused, setPaused] = useState(false);

  const activeMeta = ANIMATIONS.find((a) => a.id === selectedId) || ANIMATIONS[0];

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

    let t = 0;
    const trail = [];
    const bodies = Array.from({ length: 16 }, (_, i) => ({
      r: 32 + i * 12,
      angle: i * 0.6,
      speed: (0.45 + (i % 4) * 0.18) * (i % 2 === 0 ? 1 : -1),
      size: 2.5 + (i % 3),
      hue: 195 + (i * 14) % 140,
    }));

    let last = performance.now();

    const render = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!paused) {
        t += dt;
      }

      if (selectedId === 'orbits') {
        ctx.fillStyle = 'rgba(6, 9, 19, 0.22)';
        ctx.fillRect(0, 0, width, height);
        const cx = width / 2;
        const cy = height / 2;

        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.fill();

        for (const b of bodies) {
          if (!paused) b.angle += b.speed * dt;
          const x = cx + Math.cos(b.angle) * b.r;
          const y = cy + Math.sin(b.angle) * b.r * 0.72;
          ctx.beginPath();
          ctx.arc(x, y, b.size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${b.hue}, 86%, 65%, 0.92)`;
          ctx.fill();
        }
      } else if (selectedId === 'curve') {
        ctx.fillStyle = 'rgba(6, 9, 19, 0.24)';
        ctx.fillRect(0, 0, width, height);
        const prog = (t * 0.42) % 1;
        const x = width * (0.08 + prog * 0.84);
        const lift = Math.sin(prog * Math.PI) * -82;
        const y = height * 0.64 + lift + Math.pow(prog, 1.35) * 28;

        if (!paused) {
          trail.push({ x, y });
          if (trail.length > 34) trail.shift();
        }

        for (let i = 0; i < trail.length; i++) {
          const ratio = (i + 1) / trail.length;
          ctx.beginPath();
          ctx.arc(trail[i].x, trail[i].y, ratio * 5.5 + 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(56, 189, 248, ${ratio * 0.85})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(x, y, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
      } else {
        ctx.fillStyle = '#060913';
        ctx.fillRect(0, 0, width, height);
        const cols = 14;
        const rows = 8;
        const padX = 36;
        const padY = 34;
        const gapX = Math.max((width - padX * 2) / (cols - 1), 10);
        const gapY = Math.max((height - padY * 2) / (rows - 1), 10);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const wave = Math.sin(c * 0.5 + t * 2.2) * Math.cos(r * 0.5 - t * 2.2);
            const px = padX + c * gapX;
            const py = padY + r * gapY + wave * 9;
            ctx.beginPath();
            ctx.arc(px, py, 3 + Math.abs(wave) * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = wave >= 0 ? '#38bdf8' : '#a78bfa';
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [selectedId, paused]);

  const handleDownload = () => {
    const html = buildStandaloneHtml(selectedId);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeMeta.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="panel-card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Watch &amp; Download Code</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            {activeMeta.summary}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="btn-primary" style={{ flex: '0 0 auto' }} onClick={handleDownload}>
            Download Source (.html)
          </button>
        </div>
      </div>

      <div className="tab-strip" style={{ marginTop: 0 }}>
        {ANIMATIONS.map((anim) => (
          <button
            key={anim.id}
            type="button"
            className={`pill-tab ${selectedId === anim.id ? 'active' : ''}`}
            onClick={() => setSelectedId(anim.id)}
          >
            {anim.title}
          </button>
        ))}
      </div>

      <div className="obs-canvas-box" style={{ height: 330, marginTop: 10 }}>
        <canvas ref={canvasRef} className="obs-canvas" />
      </div>
    </section>
  );
}
