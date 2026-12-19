import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SiteConfig } from '../types/realestate';

interface SplashPreloaderProps {
  config: SiteConfig;
  onComplete: () => void;
}

let introPlayedInVisit = false;

export const SplashPreloader: React.FC<SplashPreloaderProps> = ({
  config,
  onComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bg1Ref = useRef<HTMLImageElement>(null);
  const bg2Ref = useRef<HTMLImageElement>(null);
  const bg3Ref = useRef<HTMLImageElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const axisLineRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const goldRuleRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const brokerRef = useRef<HTMLParagraphElement>(null);
  const mottoRef = useRef<HTMLParagraphElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  const logoSrc = config.logoUrl || '/src/assets/images/logo_mv_emblem.jpg';

  const finishIntro = () => {
    introPlayedInVisit = true;
    setHidden(true);
    onComplete();
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || introPlayedInVisit) {
      finishIntro();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { force3D: true },
        onComplete: finishIntro,
      });

      if (progressRef.current) {
        tl.fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 4.0, ease: 'none', transformOrigin: 'left center' },
          0
        );
      }

      if (bg1Ref.current) {
        tl.fromTo(
          bg1Ref.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1.02, opacity: 0.2, duration: 1.8, ease: 'power2.out' },
          0
        );
        tl.to(bg1Ref.current, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 1.6);
      }

      if (bg2Ref.current) {
        tl.fromTo(
          bg2Ref.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1.01, opacity: 0.2, duration: 1.8, ease: 'power1.inOut' },
          1.4
        );
        tl.to(bg2Ref.current, { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, 2.9);
      }

      if (bg3Ref.current) {
        tl.fromTo(
          bg3Ref.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1.0, opacity: 0.22, duration: 1.6, ease: 'power1.out' },
          2.6
        );
      }

      if (axisLineRef.current) {
        tl.fromTo(
          axisLineRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 0.5, duration: 1.1, ease: 'power3.out' },
          0.1
        );
      }

      if (topBarRef.current) {
        tl.fromTo(
          topBarRef.current,
          { y: -12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          0.25
        );
      }

      if (logoWrapRef.current) {
        tl.fromTo(
          logoWrapRef.current,
          { opacity: 0, scale: 0.88, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: 'power3.out' },
          0.15
        );
      }

      if (sheenRef.current) {
        tl.fromTo(
          sheenRef.current,
          { xPercent: -135, opacity: 0 },
          { xPercent: 145, opacity: 0.75, duration: 1.9, ease: 'power2.inOut' },
          0.95
        );
      }

      if (goldRuleRef.current) {
        tl.fromTo(
          goldRuleRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.8, ease: 'power3.out' },
          1.15
        );
      }

      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
          1.35
        );
      }

      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          1.65
        );
      }

      if (brokerRef.current) {
        tl.fromTo(
          brokerRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
          2.0
        );
      }

      if (mottoRef.current) {
        tl.fromTo(
          mottoRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          2.4
        );
      }

      tl.to(
        containerRef.current,
        { yPercent: -100, opacity: 0, duration: 0.8, ease: 'power4.inOut' },
        3.95
      );
    }, containerRef);

    const safetyTimer = setTimeout(finishIntro, 5200);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-white overflow-hidden flex flex-col items-center justify-center px-6 select-none"
      style={{ willChange: 'transform, opacity' }}
      aria-label={`Abertura ${config.brandName}`}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          ref={bg1Ref}
          src="/src/assets/images/emp_vitta_aurea.jpg"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
        <img
          ref={bg2Ref}
          src="/src/assets/images/emp_vitta_serena.jpg"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
        <img
          ref={bg3Ref}
          src="/src/assets/images/emp_apartamentos_170k.jpg"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F3]/92 via-white/85 to-white/95" />

        <div
          ref={axisLineRef}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-[#C59B38]/40 to-transparent opacity-0 origin-top"
          style={{ willChange: 'transform, opacity' }}
        />

        <div
          ref={sheenRef}
          className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
      </div>

      <div
        ref={topBarRef}
        className="fixed top-6 left-6 right-6 z-20 flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-gray-500 opacity-0"
      >
        <span>{config.brandName}</span>
        <span className="hidden sm:inline">
          {config.cityRegion} · {config.creci}
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-3xl w-full text-center">
        <div
          ref={logoWrapRef}
          className="mb-7 opacity-0 flex items-center justify-center rounded-3xl overflow-hidden bg-[#041428] p-3 shadow-[0_24px_60px_rgba(11,37,69,0.22)] border border-[#C59B38]/35"
          style={{ willChange: 'transform, opacity' }}
        >
          <img
            src={logoSrc}
            alt={config.brandName}
            decoding="async"
            className="w-48 sm:w-60 h-auto object-contain rounded-2xl"
          />
        </div>

        <div
          ref={goldRuleRef}
          className="w-40 h-[1.5px] bg-gradient-to-r from-transparent via-[#C59B38] to-transparent mb-6 opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />

        <div className="overflow-hidden mb-2">
          <p
            ref={eyebrowRef}
            className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#0B2545] opacity-0"
          >
            Corretor de Imóveis · {config.cityRegion}
          </p>
        </div>

        <div className="overflow-hidden">
          <h2
            ref={titleRef}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F172A] opacity-0"
          >
            {config.brandName}
          </h2>
        </div>

        <div className="overflow-hidden mt-3">
          <p
            ref={brokerRef}
            className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-gray-600 opacity-0"
          >
            {config.creci} · Casa Paraibana Negócios Imobiliários
          </p>
        </div>

        <p
          ref={mottoRef}
          className="mt-5 font-editorial italic text-2xl sm:text-3xl text-[#C59B38] opacity-0"
        >
          “{config.phrase1}”
        </p>
      </div>

      <div className="fixed bottom-6 left-6 z-20 hidden sm:flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-gray-400">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C59B38]" />
        <span>Atendimento Direto</span>
      </div>

      <div className="fixed bottom-0 left-0 right-0 h-[3px] bg-gray-100 z-20">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-[#0B2545] via-[#C59B38] to-[#0B2545] origin-left scale-x-0"
          style={{ willChange: 'transform' }}
        />
      </div>

      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-6 right-6 z-20 px-5 py-2.5 rounded-full border border-gray-200 bg-white/95 backdrop-blur-xs shadow-sm text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F172A] hover:border-[#0B2545] hover:text-[#0B2545] transition cursor-pointer"
      >
        Pular abertura
      </button>
    </div>
  );
};
