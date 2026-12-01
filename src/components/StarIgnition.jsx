import React, { useEffect, useRef } from 'react';

export default function StarIgnition({ visitorName = 'Explorer', onComplete }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const duration = 1750;
    const start = performance.now();
    let done = false;
    let rafId;

    const sparks = Array.from({ length: 28 }, (_, idx) => ({
      angle: (idx / 28) * Math.PI * 2,
      speed: 0.55 + (idx % 5) * 0.18,
      radius: 2 + (idx % 3) * 1.3,
    }));

    const drawStar = (outerR, innerR, points, alpha, rotation) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / points;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.9)';
      ctx.shadowBlur = 24;
      ctx.fill();
      ctx.restore();
    };

    const tick = (now) => {
      const elapsed = now - start;
      const p = Math.min(elapsed / duration, 1);
      // Smooth ease-in-out ignition curve
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

      ctx.clearRect(0, 0, size, size);

      // Outer halo
      const glowR = 14 + ease * 95;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowR);
      grad.addColorStop(0, `rgba(255, 251, 235, ${0.95 * (1 - p * 0.25)})`);
      grad.addColorStop(0.4, `rgba(251, 191, 36, ${0.55 * ease})`);
      grad.addColorStop(0.75, `rgba(56, 189, 248, ${0.28 * ease})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Radiating ignition sparks
      for (const s of sparks) {
        const dist = 16 + ease * 115 * s.speed;
        const sx = cx + Math.cos(s.angle + ease * 0.7) * dist;
        const sy = cy + Math.sin(s.angle + ease * 0.7) * dist;
        ctx.beginPath();
        ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${Math.max(0, 1 - p * 0.9)})`;
        ctx.fill();
      }

      // 5-point igniting star
      const outer = 16 + ease * 46;
      const inner = outer * 0.42;
      drawStar(outer, inner, 5, 0.35 + ease * 0.65, ease * 0.65);

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!done) {
        done = true;
        if (typeof onComplete === 'function') onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      done = true;
      cancelAnimationFrame(rafId);
    };
  }, [onComplete]);

  return (
    <div className="star-ignition-overlay" role="status" aria-live="polite">
      <canvas ref={canvasRef} className="star-ignition-canvas" />
      <p className="ignition-label">Igniting star for {visitorName}...</p>
    </div>
  );
}
