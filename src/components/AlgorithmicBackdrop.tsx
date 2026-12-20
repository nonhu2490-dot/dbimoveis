import React, { useEffect, useRef } from 'react';

/**
 * Fundo arquitetônico algorítmico claro usado quando ainda não há
 * vídeo de entrada ou foto de destaque cadastrada no Admin.
 */
export const AlgorithmicBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Clean white/off-white architectural gradient
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(0.55, '#FAFBFD');
      bgGrad.addColorStop(1, '#F3F4F6');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural blueprint grid on right side
      ctx.strokeStyle = 'rgba(209, 213, 219, 0.42)';
      ctx.lineWidth = 1;
      const step = 64;
      for (let x = Math.round(w * 0.45); x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(Math.round(w * 0.45), y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Parametric architectural arcs (terracotta & coastal sun amber)
      const cx = w * 0.78;
      const cy = h * 0.48;
      const drift = prefersReduced ? 0 : Math.sin(t * 0.6) * 8;

      ctx.strokeStyle = 'rgba(185, 86, 54, 0.14)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy + drift * (i * 0.25), 110 * i, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(217, 147, 22, 0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx - 80, cy + 40 - drift, 180, -Math.PI * 0.4, Math.PI * 0.8);
      ctx.stroke();

      // Subtle left white dissolve veil for crystal-clear typography
      const veil = ctx.createLinearGradient(0, 0, w * 0.62, 0);
      veil.addColorStop(0, 'rgba(255, 255, 255, 1)');
      veil.addColorStop(0.75, 'rgba(255, 255, 255, 0.92)');
      veil.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w * 0.65, h);

      if (!prefersReduced) {
        t += 0.015;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
};
