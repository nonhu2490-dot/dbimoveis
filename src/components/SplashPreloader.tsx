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

  const logoSrc = config.logoUrl || '/src/assets/images/logo_lm_emblem.png';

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
          { scaleX: 1, duration: 3.6, ease: 'none', transformOrigin: 'left center' },
          0
        );
      }

      if (bg1Ref.current) {
        tl.fromTo(
          bg1Ref.current,
          { scale: 1.07, opacity: 0 },
          { scale: 1.01, opacity: 0.2, duration: 1.7, ease: 'power2.out' },
          0
        );
        tl.to(bg1Ref.current, { opacity: 0, duration: 0.85, ease: 'power1.inOut' }, 1.5);
      }

      if (bg2Ref.current) {
        tl.fromTo(
          bg2Ref.current,
          { scale: 1.07, opacity: 0 },
          { scale: 1.0, opacity: 0.22, duration: 1.6, ease: 'power1.inOut' },
          1.3
        );
        tl.to(bg2Ref.current, { opacity: 0, duration: 0.8, ease: 'power1.inOut' }, 2.6);
      }

      if (bg3Ref.current) {
        tl.fromTo(
          bg3Ref.current,
          { scale: 1.06, opacity: 0 },
          { scale: 1.0, opacity: 0.22, duration: 1.4, ease: 'power1.out' },
          2.35
        );
      }

      if (axisLineRef.current) {
        tl.fromTo(
          axisLineRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 0.45, duration: 1.0, ease: 'power3.out' },
          0.1
        );
      }

      if (topBarRef.current) {
        tl.fromTo(
          topBarRef.current,
          { y: -12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          0.2
        );
      }

      if (logoWrapRef.current) {
        tl.fromTo(
          logoWrapRef.current,
          { opacity: 0, scale: 0.88, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: 'power3.out' },
          0.15
        );
      }

      if (sheenRef.current) {
        tl.fromTo(
          sheenRef.current,
          { xPercent: -135, opacity: 0 },
          { xPercent: 145, opacity: 0.7, duration: 1.75, ease: 'power2.inOut' },
          0.85
        );
      }

      if (goldRuleRef.current) {
        tl.fromTo(
          goldRuleRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.75, ease: 'power3.out' },
          1.0
        );
      }

      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
          1.2
        );
      }

      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          1.45
        );
      }

      if (brokerRef.current) {
        tl.fromTo(
          brokerRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
          1.75
        );
      }

      if (mottoRef.current) {
        tl.fromTo(
          mottoRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          2.1
        );
      }

      tl.to(
        containerRef.current,
        { yPercent: -100, opacity: 0, duration: 0.75, ease: 'power4.inOut' },
        3.55
      );
    }, containerRef);

    const safetyTimer = setTimeout(finishIntro, 4700);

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
          src="/src/assets/images/porto_belo_bay_aerial_1797774140281.jpg"
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
        <img
          ref={bg2Ref}
          src="/src/assets/images/porto_belo_pier_aerial_1797774138663.jpg"
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
        <img
          ref={bg3Ref}
          src="/src/assets/images/meia_praia_itapema_aerial_1797774139387.jpg"
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#FCF8F2]/92 via-white/88 to-white/96" />

        <div
          ref={axisLineRef}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-[#D99316]/40 to-transparent opacity-0 origin-top"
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
          className="mb-6 opacity-0 flex items-center justify-center rounded-3xl overflow-hidden bg-[#1E242B] p-1 shadow-[0_24px_60px_rgba(185,86,54,0.18)] border border-[#E5A93C]/40"
          style={{ willChange: 'transform, opacity' }}
        >
          <img
            src={logoSrc}
            alt={config.brandName}
            decoding="async"
            className="w-28 sm:w-32 h-28 sm:h-32 object-contain rounded-2xl"
          />
        </div>

        <div
          ref={goldRuleRef}
          className="w-40 h-[1.5px] bg-gradient-to-r from-transparent via-[#D99316] to-transparent mb-5 opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />

        <div className="overflow-hidden mb-2">
          <p
            ref={eyebrowRef}
            className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#B95636] opacity-0"
          >
            Consultoria Imobiliária Estratégica
          </p>
        </div>

        <div className="overflow-hidden">
          <h2
            ref={titleRef}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1E242B] opacity-0"
          >
            {config.brandName}
          </h2>
        </div>

        <div className="overflow-hidden mt-3">
          <p
            ref={brokerRef}
            className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-gray-600 opacity-0"
          >
            {config.creci} · Porto Belo · Itapema · Bombinhas
          </p>
        </div>

        <p
          ref={mottoRef}
          className="mt-5 font-editorial italic text-2xl sm:text-3xl text-[#B95636] opacity-0"
        >
          “{config.phrase1}”
        </p>
      </div>

      <div className="fixed bottom-6 left-6 z-20 hidden sm:flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-gray-400">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D99316]" />
        <span>Atendimento Direto</span>
      </div>

      <div className="fixed bottom-0 left-0 right-0 h-[3px] bg-gray-100 z-20">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-[#B95636] via-[#E5A93C] to-[#B95636] origin-left scale-x-0"
          style={{ willChange: 'transform' }}
        />
      </div>

      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-6 right-6 z-20 px-5 py-2.5 rounded-full border border-gray-200 bg-white/95 backdrop-blur-xs shadow-sm text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E242B] hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
      >
        Pular abertura
      </button>
    </div>
  );
};
