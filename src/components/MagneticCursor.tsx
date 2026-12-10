import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

/**
 * Cursor magnético discreto exclusivo para desktop (hover: hover e pointer: fine).
 * Executa requestAnimationFrame apenas enquanto o ponteiro se desloca até estabilizar (0% CPU em repouso).
 */
export const MagneticCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const labelRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const tick = () => {
      const dx = mouseX - curX;
      const dy = mouseY - curY;
      curX += dx * 0.22;
      curY += dy * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visibleRef.current) {
        visibleRef.current = true;
        curX = mouseX;
        curY = mouseY;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const trigger = target?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = trigger
        ? trigger.getAttribute('data-cursor-label') || 'Ver detalhes'
        : null;

      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
      }

      scheduleTick();
    };

    const onLeave = () => {
      visibleRef.current = false;
      labelRef.current = null;
      setVisible(false);
      setLabel(null);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled || !visible) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[70] pointer-events-none hidden lg:flex items-center justify-center"
      style={{ willChange: 'transform' }}
    >
      {label ? (
        <div className="px-3.5 py-2 rounded-full bg-white/95 border border-gray-200 shadow-[0_10px_28px_rgba(15,23,42,0.14)] flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1F2937] whitespace-nowrap">
          <span>{label}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#B91C1C]" />
        </div>
      ) : (
        <div className="w-3 h-3 rounded-full border border-[#B91C1C]/70 bg-white/70" />
      )}
    </div>
  );
};
