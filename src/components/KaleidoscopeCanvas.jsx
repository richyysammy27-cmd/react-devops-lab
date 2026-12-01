import React, { useEffect, useRef } from 'react';

export default function KaleidoscopeCanvas({ dimmed = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const slices = 10;
    const rings = 6;
    const start = performance.now();

    const render = (now) => {
      const t = (now - start) * 0.00055;
      ctx.fillStyle = 'rgba(6, 9, 19, 0.22)';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxRadius = Math.hypot(cx, cy) * 0.95;
      const stepAngle = (Math.PI * 2) / slices;

      ctx.save();
      ctx.translate(cx, cy);

      for (let i = 0; i < slices; i++) {
        ctx.save();
        ctx.rotate(i * stepAngle + t * 0.35);
        if (i % 2 === 1) {
          ctx.scale(1, -1);
        }

        for (let r = 1; r <= rings; r++) {
          const frac = r / rings;
          const radius = frac * maxRadius * (0.78 + 0.14 * Math.sin(t * 2.1 + r));
          const angle = t * (0.9 + r * 0.15) + r * 0.4;
          const px = Math.cos(angle) * radius * 0.65;
          const py = Math.sin(angle) * radius * 0.35;
          const hue = (195 + r * 24 + t * 45) % 360;

          ctx.beginPath();
          ctx.arc(px, py, 6 + r * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${hue}, 82%, 62%, 0.18)`;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(px, py);
          ctx.strokeStyle = `hsla(${(hue + 40) % 360}, 90%, 68%, 0.14)`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.restore();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`kaleidoscope-backdrop ${dimmed ? 'dimmed' : ''}`}
    />
  );
}
