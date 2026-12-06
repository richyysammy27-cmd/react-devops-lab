import React, { useEffect, useRef } from 'react';

function getStarPoint(t, cx, cy, outerR, innerR) {
  // 10 segments around a 5-pointed star, starting from top (-PI/2)
  const totalSegments = 10;
  const scaled = (((t % 1) + 1) % 1) * totalSegments;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;

  const a1 = -Math.PI / 2 + (idx * Math.PI) / 5;
  const a2 = -Math.PI / 2 + ((idx + 1) * Math.PI) / 5;
  const r1 = idx % 2 === 0 ? outerR : innerR;
  const r2 = (idx + 1) % 2 === 0 ? outerR : innerR;

  const x1 = cx + Math.cos(a1) * r1;
  const y1 = cy + Math.sin(a1) * r1;
  const x2 = cx + Math.cos(a2) * r2;
  const y2 = cy + Math.sin(a2) * r2;

  return {
    x: x1 + (x2 - x1) * frac,
    y: y1 + (y2 - y1) * frac,
  };
}

export default function StarIgnition({ visitorName = 'Explorer', onComplete }) {
  const canvasRef = useRef(null);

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
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const sparks = [];
    const bgStars = Array.from({ length: 65 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 0.8 + (i % 3) * 0.7,
      phase: i * 0.6,
    }));

    const start = performance.now();
    const durationMs = 3400;
    let finished = false;
    let last = start;

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);

      ctx.fillStyle = 'rgba(5, 8, 18, 0.24)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - 14;
      const baseR = Math.min(width, height) * 0.24;
      const outerR = Math.max(54, Math.min(118, baseR));
      const innerR = outerR * 0.42;

      // Subtle starfield background
      for (const s of bgStars) {
        const alpha = 0.25 + 0.35 * Math.sin(elapsed * 0.003 + s.phase);
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
        ctx.fill();
      }

      // Draw traced star outline progressively
      const traceProgress = Math.min(progress / 0.72, 1);
      const steps = 120;
      const activeSteps = Math.floor(traceProgress * steps);

      if (activeSteps > 1) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= activeSteps; i++) {
          const pt = getStarPoint(i / steps, cx, cy, outerR, innerR);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.restore();
      }

      // Glowing comet head & particle burst
      const headPt = getStarPoint(traceProgress, cx, cy, outerR, innerR);
      if (progress < 0.85) {
        const spawnCount = progress > 0.68 ? 8 : 3;
        for (let i = 0; i < spawnCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 25 + Math.random() * (progress > 0.68 ? 130 : 55);
          sparks.push({
            x: headPt.x,
            y: headPt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.9 + Math.random() * 1.1,
            size: 1.5 + Math.random() * 2.5,
            gold: Math.random() > 0.25,
          });
        }

        const glow = ctx.createRadialGradient(headPt.x, headPt.y, 1, headPt.x, headPt.y, 26);
        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.4, '#fde047');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(headPt.x, headPt.y, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(253, 224, 71, ${p.life})`
          : `rgba(125, 211, 252, ${p.life})`;
        ctx.fill();
      }

      if (progress >= 1 && !finished) {
        finished = true;
        if (typeof onComplete === 'function') {
          onComplete();
        }
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [onComplete]);

  return (
    <div className="ignition-stage" role="status" aria-live="polite">
      <canvas ref={canvasRef} className="ignition-canvas" />
      <div className="ignition-caption">
        <div className="ignition-label">Igniting star for {visitorName}...</div>
        <div className="ignition-sub">Calibrating your lab access</div>
      </div>
    </div>
  );
}
