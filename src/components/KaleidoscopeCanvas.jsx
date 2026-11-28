import { useEffect, useRef } from "react";
import "./KaleidoscopeCanvas.css";

const COOL_PALETTE = [
  [34, 211, 238],  // cyan
  [56, 189, 248],  // ice sky blue
  [37, 99, 235],   // cobalt
  [99, 102, 241],  // cool indigo
  [20, 184, 166],  // teal
];

export default function KaleidoscopeCanvas({ intensity = 1 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const startTime = performance.now();
    const segments = 10;
    const sliceAngle = (Math.PI * 2) / segments;
    const orbs = [
      { distRatio: 0.14, radiusRatio: 0.12, speed: 0.55, phase: 0.0, colorIdx: 0 },
      { distRatio: 0.24, radiusRatio: 0.15, speed: -0.38, phase: 1.3, colorIdx: 1 },
      { distRatio: 0.34, radiusRatio: 0.18, speed: 0.27, phase: 2.6, colorIdx: 2 },
      { distRatio: 0.19, radiusRatio: 0.11, speed: -0.68, phase: 4.1, colorIdx: 3 },
      { distRatio: 0.29, radiusRatio: 0.13, speed: 0.42, phase: 5.2, colorIdx: 4 },
    ];

    const render = (now) => {
      const elapsed = (now - startTime) / 1000;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseScale = Math.min(width, height);

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(4, 10, 22, 0.24)";
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(elapsed * 0.09);

      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < segments; i++) {
        ctx.save();
        ctx.rotate(i * sliceAngle);
        if (i % 2 === 1) {
          ctx.scale(1, -1);
        }

        // Subtle radial light ray per mirror wedge
        const rayGrad = ctx.createLinearGradient(0, 0, baseScale * 0.55, Math.tan(sliceAngle * 0.5) * baseScale * 0.55);
        rayGrad.addColorStop(0, `rgba(56, 189, 248, ${0.08 * intensity})`);
        rayGrad.addColorStop(0.6, `rgba(37, 99, 235, ${0.04 * intensity})`);
        rayGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(baseScale * 0.58, 0);
        ctx.lineTo(
          baseScale * 0.58 * Math.cos(sliceAngle),
          baseScale * 0.58 * Math.sin(sliceAngle)
        );
        ctx.closePath();
        ctx.fill();

        // Glowing cool orbs inside each mirrored wedge
        for (const orb of orbs) {
          const pulse = 0.85 + 0.15 * Math.sin(elapsed * 1.6 + orb.phase);
          const angle = elapsed * orb.speed + orb.phase;
          const dist = orb.distRatio * baseScale * (0.92 + 0.08 * Math.cos(elapsed * 0.9 + orb.phase));
          const ox = Math.cos(angle) * dist;
          const oy = Math.sin(angle) * dist * 0.65;
          const r = Math.max(18, orb.radiusRatio * baseScale * pulse);
          const [cr, cg, cb] = COOL_PALETTE[orb.colorIdx];

          const grad = ctx.createRadialGradient(ox, oy, 1, ox, oy, r);
          grad.addColorStop(0, `rgba(224, 242, 254, ${0.52 * intensity})`);
          grad.addColorStop(0.28, `rgba(${cr}, ${cg}, ${cb}, ${0.38 * intensity})`);
          grad.addColorStop(0.7, `rgba(${cr}, ${cg}, ${cb}, ${0.12 * intensity})`);
          grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="kaleidoscope-canvas" aria-hidden="true" />;
}
